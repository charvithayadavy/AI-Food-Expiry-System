const nodemailer = require('nodemailer');
const twilio = require('twilio');

// Transporter setup
let transporter;

const setupEmail = async () => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    console.log('Nodemailer SMTP Transporter configured.');
  } else {
    // Fallback to Ethereal in-memory mailer or local log
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log(`Nodemailer Ethereal SMTP configured. Test Account User: ${testAccount.user}`);
      console.log(`Note: Sent emails can be viewed at: https://ethereal.email`);
    } catch (err) {
      console.log('Nodemailer fallback to console logging due to connection issues.');
      transporter = {
        sendMail: async (mailOptions) => {
          console.log('\n--- [MOCK EMAIL SENT] ---');
          console.log(`To: ${mailOptions.to}`);
          console.log(`Subject: ${mailOptions.subject}`);
          console.log(`Body: ${mailOptions.text || mailOptions.html}`);
          console.log('-------------------------\n');
          return { messageId: 'mock-id-' + Date.now() };
        }
      };
    }
  }
};

setupEmail();

// Twilio SMS setup
let twilioClient = null;
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_FROM_NUMBER;

if (accountSid && authToken && fromNumber) {
  twilioClient = twilio(accountSid, authToken);
  console.log('Twilio SMS Client configured.');
} else {
  console.log('Twilio credentials missing. Using Mock SMS Client.');
}

const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"FreshGuard AI" <no-reply@freshguard.ai>',
      to,
      subject,
      text,
      html,
    });
    console.log(`Email sent successfully: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

const sendSMS = async (to, body) => {
  try {
    if (twilioClient && fromNumber) {
      const message = await twilioClient.messages.create({
        body,
        from: fromNumber,
        to,
      });
      console.log(`SMS sent successfully: ${message.sid}`);
      return message;
    } else {
      console.log('\n--- [MOCK SMS SENT] ---');
      console.log(`To: ${to}`);
      console.log(`Body: ${body}`);
      console.log('-----------------------\n');
      return { sid: 'mock-sms-id-' + Date.now() };
    }
  } catch (error) {
    console.error('Error sending SMS:', error);
    throw error;
  }
};

module.exports = { sendEmail, sendSMS };
