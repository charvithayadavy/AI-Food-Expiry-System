const Prediction = require('../models/Prediction');

// Default database of common foods for immediate offline/local use
const defaultFoodDb = [
  {
    keyword: 'apple',
    category: 'Fruits',
    shelfLifePantry: 7,
    shelfLifeFridge: 30,
    shelfLifeFreezer: 180,
    recommendations: 'Keep in a cool, dark place or in the crisper drawer of your refrigerator. Keep apples away from other fruits to prevent them from ripening too fast.',
    confidenceScore: 98
  },
  {
    keyword: 'banana',
    category: 'Fruits',
    shelfLifePantry: 5,
    shelfLifeFridge: 7,
    shelfLifeFreezer: 60,
    recommendations: 'Store at room temperature until ripe, then refrigerate (the skin will blacken but the flesh stays good). Can be peeled and frozen for smoothies.',
    confidenceScore: 95
  },
  {
    keyword: 'milk',
    category: 'Dairy',
    shelfLifePantry: 0,
    shelfLifeFridge: 7,
    shelfLifeFreezer: 90,
    recommendations: 'Store on an interior shelf in your refrigerator, not in the door where temperature fluctuates. Can be frozen but may separate when thawed.',
    confidenceScore: 96
  },
  {
    keyword: 'cheese',
    category: 'Dairy',
    shelfLifePantry: 1,
    shelfLifeFridge: 21,
    shelfLifeFreezer: 180,
    recommendations: 'Wrap tightly in wax paper or parchment paper, then in plastic wrap to prevent drying out while allowing it to breathe.',
    confidenceScore: 90
  },
  {
    keyword: 'yogurt',
    category: 'Dairy',
    shelfLifePantry: 0,
    shelfLifeFridge: 14,
    shelfLifeFreezer: 60,
    recommendations: 'Keep tightly sealed in the refrigerator. Consume within 7 days of opening.',
    confidenceScore: 92
  },
  {
    keyword: 'chicken',
    category: 'Meat',
    shelfLifePantry: 0,
    shelfLifeFridge: 2,
    shelfLifeFreezer: 270,
    recommendations: 'Keep in the coldest part of the fridge. Freeze immediately if not planning to cook within 2 days. Store in airtight container.',
    confidenceScore: 97
  },
  {
    keyword: 'beef',
    category: 'Meat',
    shelfLifePantry: 0,
    shelfLifeFridge: 3,
    shelfLifeFreezer: 300,
    recommendations: 'Store in original packaging or airtight container. Freeze to extend shelf life up to 10 months.',
    confidenceScore: 97
  },
  {
    keyword: 'fish',
    category: 'Meat',
    shelfLifePantry: 0,
    shelfLifeFridge: 2,
    shelfLifeFreezer: 180,
    recommendations: 'Store on ice in the refrigerator and cook within 1-2 days, or freeze immediately.',
    confidenceScore: 95
  },
  {
    keyword: 'bread',
    category: 'Others',
    shelfLifePantry: 5,
    shelfLifeFridge: 10,
    shelfLifeFreezer: 90,
    recommendations: 'Store in a cool, dry place. Freezing is best for long-term storage; refrigerating can actually make it go stale faster.',
    confidenceScore: 88
  },
  {
    keyword: 'egg',
    category: 'Dairy',
    shelfLifePantry: 7,
    shelfLifeFridge: 35,
    shelfLifeFreezer: 0,
    recommendations: 'Store in their original carton on an inside shelf of the refrigerator. Do not freeze in shell.',
    confidenceScore: 95
  },
  {
    keyword: 'tomato',
    category: 'Vegetables',
    shelfLifePantry: 7,
    shelfLifeFridge: 14,
    shelfLifeFreezer: 90,
    recommendations: 'Store stem-side down at room temperature until fully ripe, then transfer to the fridge if you need to keep them longer.',
    confidenceScore: 90
  },
  {
    keyword: 'potato',
    category: 'Vegetables',
    shelfLifePantry: 30,
    shelfLifeFridge: 60,
    shelfLifeFreezer: 300,
    recommendations: 'Store in a cool, dark, well-ventilated place. Keep away from onions, as they release gases that cause potatoes to spoil faster.',
    confidenceScore: 95
  },
  {
    keyword: 'lettuce',
    category: 'Vegetables',
    shelfLifePantry: 0,
    shelfLifeFridge: 7,
    shelfLifeFreezer: 0,
    recommendations: 'Wash, dry thoroughly, and wrap in paper towels before placing in a plastic bag in the crisper drawer.',
    confidenceScore: 90
  },
  {
    keyword: 'spinach',
    category: 'Vegetables',
    shelfLifePantry: 0,
    shelfLifeFridge: 5,
    shelfLifeFreezer: 240,
    recommendations: 'Keep dry. Moisture causes greens to decay rapidly. Line container with paper towels.',
    confidenceScore: 90
  },
  {
    keyword: 'carrot',
    category: 'Vegetables',
    shelfLifePantry: 14,
    shelfLifeFridge: 30,
    shelfLifeFreezer: 270,
    recommendations: 'Cut off green tops (which draw out moisture) and store in a bag or wrapped in a damp paper towel in the fridge.',
    confidenceScore: 93
  },
  {
    keyword: 'orange',
    category: 'Fruits',
    shelfLifePantry: 7,
    shelfLifeFridge: 21,
    shelfLifeFreezer: 270,
    recommendations: 'Store in a cool place, or in the refrigerator. Do not store in airtight plastic bags to prevent mold.',
    confidenceScore: 94
  },
  {
    keyword: 'banana',
    category: 'Fruits',
    shelfLifePantry: 5,
    shelfLifeFridge: 7,
    shelfLifeFreezer: 90,
    recommendations: 'Store on a hanger or hook at room temperature. Wrap stems in plastic wrap to slow ripening.',
    confidenceScore: 95
  },
  {
    keyword: 'strawberry',
    category: 'Fruits',
    shelfLifePantry: 1,
    shelfLifeFridge: 5,
    shelfLifeFreezer: 300,
    recommendations: 'Do not wash until ready to eat. Store in a shallow container lined with paper towels to absorb excess moisture.',
    confidenceScore: 92
  },
  {
    keyword: 'juice',
    category: 'Beverages',
    shelfLifePantry: 7,
    shelfLifeFridge: 10,
    shelfLifeFreezer: 180,
    recommendations: 'Once opened, keep refrigerated and consume within 7-10 days.',
    confidenceScore: 90
  },
  {
    keyword: 'beer',
    category: 'Beverages',
    shelfLifePantry: 120,
    shelfLifeFridge: 180,
    shelfLifeFreezer: 0,
    recommendations: 'Store upright in a cool, dark place or in the refrigerator. Do not freeze.',
    confidenceScore: 95
  },
  {
    keyword: 'chips',
    category: 'Snacks',
    shelfLifePantry: 30,
    shelfLifeFridge: 45,
    shelfLifeFreezer: 90,
    recommendations: 'Keep sealed tightly after opening. Store in a cool, dry pantry.',
    confidenceScore: 90
  },
  {
    keyword: 'chocolate',
    category: 'Snacks',
    shelfLifePantry: 180,
    shelfLifeFridge: 365,
    shelfLifeFreezer: 540,
    recommendations: 'Store in a cool, dry place. Avoid refrigeration if possible as it can cause condensation and sugar bloom.',
    confidenceScore: 95
  }
];

// Seed default predictions if database is empty
const seedPredictions = async () => {
  try {
    const count = await Prediction.countDocuments();
    if (count === 0) {
      await Prediction.insertMany(defaultFoodDb);
      console.log('Default AI food predictions seeded to database.');
    }
  } catch (error) {
    console.error('Error seeding predictions:', error);
  }
};

const getCategoryDefaults = (category) => {
  switch (category) {
    case 'Fruits':
      return { pantry: 7, fridge: 14, freezer: 90, recommendations: 'Keep fruits clean and dry. Keep separated from vegetables.', confidence: 70 };
    case 'Vegetables':
      return { pantry: 5, fridge: 10, freezer: 90, recommendations: 'Store in a crisper drawer. Keep root vegetables in a cool, dark place.', confidence: 70 };
    case 'Dairy':
      return { pantry: 0, fridge: 7, freezer: 60, recommendations: 'Keep refrigerated below 4°C (40°F). Do not leave at room temperature.', confidence: 75 };
    case 'Meat':
      return { pantry: 0, fridge: 3, freezer: 180, recommendations: 'Keep wrapped tightly. Store on bottom shelf of the fridge to prevent cross-contamination. Freeze for long-term storage.', confidence: 80 };
    case 'Snacks':
      return { pantry: 60, fridge: 90, freezer: 180, recommendations: 'Store in a sealed container in a cool, dry place.', confidence: 65 };
    case 'Beverages':
      return { pantry: 90, fridge: 180, freezer: 0, recommendations: 'Refrigerate after opening. Check label for specific details.', confidence: 70 };
    default:
      return { pantry: 7, fridge: 14, freezer: 90, recommendations: 'Store in a cool, dry place, or refrigerate as necessary.', confidence: 60 };
  }
};

/**
 * Predicts the shelf life and provides storage recommendations for a given food item.
 * @param {string} name - Name of the food item
 * @param {string} category - Category (e.g. Fruits, Vegetables, Dairy, Meat, etc.)
 * @param {string} storageCondition - Storage method (Pantry, Fridge, Freezer)
 * @returns {object} - { predictedDays: Number, recommendation: String, confidence: Number }
 */
const predictExpiry = async (name, category, storageCondition) => {
  if (!name || !category || !storageCondition) {
    throw new Error('Name, category, and storageCondition are required for prediction.');
  }

  const normalizedName = name.toLowerCase().trim();
  const normalizedCategory = category.trim();
  const normalizedStorage = storageCondition.trim();

  // 1. Check if we have a direct match in DB or local fallback
  let match = await Prediction.findOne({ keyword: new RegExp(normalizedName, 'i') });
  
  if (!match) {
    // Check locally in default list
    match = defaultFoodDb.find(item => normalizedName.includes(item.keyword) || item.keyword.includes(normalizedName));
  }

  let days = 0;
  let recommendation = '';
  let confidence = 0;

  if (match) {
    confidence = match.confidenceScore;
    recommendation = match.recommendations;
    if (normalizedStorage === 'Pantry') days = match.shelfLifePantry;
    else if (normalizedStorage === 'Freezer') days = match.shelfLifeFreezer;
    else days = match.shelfLifeFridge; // Default to Fridge
  } else {
    // 2. Use Category Defaults
    const defaults = getCategoryDefaults(normalizedCategory);
    confidence = defaults.confidence;
    recommendation = defaults.recommendations;
    if (normalizedStorage === 'Pantry') days = defaults.pantry;
    else if (normalizedStorage === 'Freezer') days = defaults.freezer;
    else days = defaults.fridge;
  }

  // 3. Fallback for 0 days to prevent invalid expiry calculation
  if (days <= 0) {
    days = 3; // minimal safe default
    recommendation = `Refrigeration/Freezing is highly recommended. ${recommendation}`;
  }

  return {
    predictedDays: days,
    recommendation,
    confidence
  };
};

module.exports = {
  predictExpiry,
  seedPredictions
};
