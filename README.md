# FreshGuard AI - Smart Food Expiry Tracker & Alert System

FreshGuard AI is a modern, full-stack web application developed to help users track food inventory, predict expiry dates using a smart heuristic AI engine, and receive automated alerts via Email and SMS.

---

## 🛠️ Prerequisites

To run this application on another laptop, make sure the following are installed:

1. **Node.js** (v18 or higher recommended) - [Download Node.js](https://nodejs.org/)
2. **MongoDB** (Community Server or an Atlas Cloud URI) - [Download MongoDB](https://www.mongodb.com/try/download/community)

---

## 🚀 Step-by-Step Setup Guide

Follow these steps to run the application on any other machine:

### 1. Copy the Project Files
Copy the entire `freshguard-ai` folder to the new laptop.

### 2. Set Up the Backend
1. Open a terminal (Command Prompt, PowerShell, or Bash) and navigate to the `backend` folder:
   ```bash
   cd freshguard-ai/backend
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` folder:
   - Copy the contents from `.env.example` into a new file named `.env`.
   - Update `MONGO_URI` if your MongoDB connection string is different.
   - (Optional) Configure SMTP/Twilio credentials if you wish to receive real emails and SMS alerts (otherwise, it will fall back to simulated console logs automatically).
4. Start the backend server:
   ```bash
   npm start
   ```
   *The backend server will run on `http://localhost:5000`.*

### 3. Set Up the Frontend
1. Open a second terminal window and navigate to the `frontend` folder:
   ```bash
   cd freshguard-ai/frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
   *The frontend application will be hosted on `http://localhost:5173`.*

---

## 🧪 Testing and Seeding Demo Data

1. Open your web browser and go to `http://localhost:5173`.
2. Go to the **Register** page to create a new user. 
   > **Note:** The very first user registered in the database is automatically assigned the **Admin** role for convenience.
3. On the Dashboard, click **"Load Demo Data"**. This instantly populates your account with 10 sample items representing different states (fresh, expiring, expired, consumed, and wasted) so you can immediately see the custom charts, graphs, and lists.
4. Try out the **"Export PDF"** button on the Inventory page to save a clean print-ready report of your items.
5. Go to the **Admin Panel** and click **"Run Expiry Check Now"** to manually trigger the daily cron job, which will simulate sending out email/SMS alerts for items near expiration.
