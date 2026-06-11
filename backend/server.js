const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { startScheduler } = require('./services/alertScheduler');
const { seedPredictions } = require('./services/aiService');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

// Initialize DB Seed for AI predictions
seedPredictions();

// Start background cron scheduler
startScheduler();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/food', require('./routes/foodRoutes'));
app.use('/api/prediction', require('./routes/predictionRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Test & Demo Seeding Route (Accessible to logged-in users)
const FoodItem = require('./models/FoodItem');
const User = require('./models/User');
const { protect } = require('./middleware/auth');
app.post('/api/test/populate', protect, async (req, res) => {
  try {
    const userId = req.user.id;

    // Delete existing food items for this user to start fresh
    await FoodItem.deleteMany({ user: userId });

    const now = new Date();

    const getRelativeDate = (daysOffset) => {
      const d = new Date(now);
      d.setDate(d.getDate() + daysOffset);
      return d;
    };

    const demoItems = [
      {
        name: 'Whole Milk',
        category: 'Dairy',
        purchaseDate: getRelativeDate(-4),
        expiryDate: getRelativeDate(2), // Expiring in 2 days (Soon)
        storageCondition: 'Fridge',
        isPredictionUsed: true,
        confidenceScore: 96,
        storageRecommendation: 'Store on an interior shelf in your refrigerator, not in the door where temperature fluctuates. Can be frozen but may separate when thawed.',
        status: 'Active'
      },
      {
        name: 'Organic Strawberries',
        category: 'Fruits',
        purchaseDate: getRelativeDate(-3),
        expiryDate: getRelativeDate(-1), // Expired 1 day ago
        storageCondition: 'Fridge',
        isPredictionUsed: true,
        confidenceScore: 92,
        storageRecommendation: 'Do not wash until ready to eat. Store in a shallow container lined with paper towels to absorb excess moisture.',
        status: 'Active'
      },
      {
        name: 'Fresh Spinach Pack',
        category: 'Vegetables',
        purchaseDate: getRelativeDate(-2),
        expiryDate: getRelativeDate(0), // Expires today
        storageCondition: 'Fridge',
        isPredictionUsed: true,
        confidenceScore: 90,
        storageRecommendation: 'Keep dry. Moisture causes greens to decay rapidly. Line container with paper towels.',
        status: 'Active'
      },
      {
        name: 'Ribeye Steak',
        category: 'Meat',
        purchaseDate: getRelativeDate(-1),
        expiryDate: getRelativeDate(1), // Expiring in 1 day (Soon)
        storageCondition: 'Fridge',
        isPredictionUsed: true,
        confidenceScore: 97,
        storageRecommendation: 'Keep in the coldest part of the fridge. Freeze immediately if not planning to cook within 2 days. Store in airtight container.',
        status: 'Active'
      },
      {
        name: 'Cheddar Cheese Block',
        category: 'Dairy',
        purchaseDate: getRelativeDate(-10),
        expiryDate: getRelativeDate(11), // Safe
        storageCondition: 'Fridge',
        isPredictionUsed: true,
        confidenceScore: 90,
        storageRecommendation: 'Wrap tightly in wax paper or parchment paper, then in plastic wrap to prevent drying out while allowing it to breathe.',
        status: 'Active'
      },
      {
        name: 'Gala Apples',
        category: 'Fruits',
        purchaseDate: getRelativeDate(-5),
        expiryDate: getRelativeDate(25), // Safe
        storageCondition: 'Pantry',
        isPredictionUsed: true,
        confidenceScore: 98,
        storageRecommendation: 'Keep in a cool, dark place or in the crisper drawer of your refrigerator. Keep apples away from other fruits to prevent them from ripening too fast.',
        status: 'Active'
      },
      {
        name: 'Potato Bag',
        category: 'Vegetables',
        purchaseDate: getRelativeDate(-15),
        expiryDate: getRelativeDate(15), // Safe
        storageCondition: 'Pantry',
        isPredictionUsed: true,
        confidenceScore: 95,
        storageRecommendation: 'Store in a cool, dark, well-ventilated place. Keep away from onions, as they release gases that cause potatoes to spoil faster.',
        status: 'Active'
      },
      {
        name: 'Potato Chips',
        category: 'Snacks',
        purchaseDate: getRelativeDate(-25),
        expiryDate: getRelativeDate(5), // Safe
        storageCondition: 'Pantry',
        isPredictionUsed: true,
        confidenceScore: 90,
        storageRecommendation: 'Keep sealed tightly after opening. Store in a cool, dry pantry.',
        status: 'Active'
      },
      {
        name: 'Greek Yogurt',
        category: 'Dairy',
        purchaseDate: getRelativeDate(-12),
        expiryDate: getRelativeDate(-2),
        storageCondition: 'Fridge',
        isPredictionUsed: true,
        confidenceScore: 92,
        storageRecommendation: 'Keep tightly sealed in the refrigerator. Consume within 7 days of opening.',
        status: 'Consumed' // Marked as consumed
      },
      {
        name: 'Salmon Fillet',
        category: 'Meat',
        purchaseDate: getRelativeDate(-8),
        expiryDate: getRelativeDate(-6),
        storageCondition: 'Fridge',
        isPredictionUsed: true,
        confidenceScore: 95,
        storageRecommendation: 'Store on ice in the refrigerator and cook within 1-2 days, or freeze immediately.',
        status: 'Wasted' // Waste tracked
      }
    ];

    const itemsToInsert = demoItems.map(item => ({ ...item, user: userId }));
    await FoodItem.insertMany(itemsToInsert);

    res.status(201).json({ message: 'Demo data populated successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Root route
app.get('/', (req, res) => {
  res.send('FreshGuard AI API is running...');
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
