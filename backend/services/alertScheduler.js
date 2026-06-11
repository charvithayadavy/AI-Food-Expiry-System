const cron = require('node-cron');
const FoodItem = require('../models/FoodItem');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Alert = require('../models/Alert');
const { sendEmail, sendSMS } = require('../config/mail');

const runScheduler = async () => {
  console.log('Running Expiry Alert Scheduler...');
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find all active food items
    const activeItems = await FoodItem.find({ status: 'Active' }).populate('user');

    for (const item of activeItems) {
      if (!item.user) continue;

      const user = item.user;
      const expiry = new Date(item.expiryDate);
      expiry.setHours(0, 0, 0, 0);

      const msPerDay = 24 * 60 * 60 * 1000;
      const daysDiff = Math.ceil((expiry.getTime() - today.getTime()) / msPerDay);

      let alertType = null;
      let sendEmailAlert = false;
      let sendSMSAlert = false;

      if (daysDiff === 7) {
        alertType = '7_days';
        sendEmailAlert = user.notifyEmail;
      } else if (daysDiff === 3) {
        alertType = '3_days';
        sendEmailAlert = user.notifyEmail;
        sendSMSAlert = user.notifySMS && user.phone;
      } else if (daysDiff === 1) {
        alertType = '1_day';
        sendEmailAlert = user.notifyEmail;
        sendSMSAlert = user.notifySMS && user.phone;
      } else if (daysDiff <= 0) {
        alertType = 'expiry_day';
        sendEmailAlert = user.notifyEmail;
        sendSMSAlert = user.notifySMS && user.phone;
      }

      if (alertType) {
        const message = daysDiff > 0 
          ? `Your ${item.name} (Category: ${item.category}) is expiring in ${daysDiff} day(s) (${expiry.toLocaleDateString()}). Please consume it soon!`
          : `Your ${item.name} (Category: ${item.category}) has expired!`;

        // 1. Create In-App Notification (Always)
        const notificationExists = await Notification.findOne({
          user: user._id,
          foodItem: item._id,
          title: `Expiration Alert: ${item.name}`
        });

        if (!notificationExists) {
          await Notification.create({
            user: user._id,
            foodItem: item._id,
            title: `Expiration Alert: ${item.name}`,
            message: message,
            type: daysDiff <= 0 ? 'Expired' : 'Warning'
          });
        }

        // 2. Email Alert
        if (sendEmailAlert) {
          const emailLogged = await Alert.findOne({
            user: user._id,
            foodItem: item._id,
            alertType,
            method: 'Email'
          });

          if (!emailLogged) {
            try {
              await sendEmail(
                user.email,
                `FreshGuard AI: ${item.name} expiring soon!`,
                message,
                `<div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
                  <h2 style="color: #e53e3e;">FreshGuard AI Expiry Alert</h2>
                  <p>Hello <strong>${user.name}</strong>,</p>
                  <p>${message}</p>
                  <p style="margin-top: 20px; font-size: 12px; color: #888;">This is an automated notification from your FreshGuard AI Pantry.</p>
                </div>`
              );
              await Alert.create({
                user: user._id,
                foodItem: item._id,
                alertType,
                method: 'Email'
              });
            } catch (err) {
              console.error(`Failed to send email to ${user.email}:`, err.message);
            }
          }
        }

        // 3. SMS Alert
        if (sendSMSAlert) {
          const smsLogged = await Alert.findOne({
            user: user._id,
            foodItem: item._id,
            alertType,
            method: 'SMS'
          });

          if (!smsLogged) {
            try {
              await sendSMS(user.phone, `FreshGuard AI Alert: ${message}`);
              await Alert.create({
                user: user._id,
                foodItem: item._id,
                alertType,
                method: 'SMS'
              });
            } catch (err) {
              console.error(`Failed to send SMS to ${user.phone}:`, err.message);
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Error in scheduler execution:', error);
  }
};

// Initialize the cron job to run every day at 8:00 AM
const startScheduler = () => {
  cron.schedule('0 8 * * *', () => {
    runScheduler();
  });
  console.log('Scheduler cron job initialized for 8:00 AM daily.');
};

module.exports = {
  startScheduler,
  runScheduler
};
