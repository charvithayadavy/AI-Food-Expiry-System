import React, { useState, useEffect } from 'react';
import { Lightbulb, Info, ChefHat, Sparkles } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import API from '../services/api';

const FoodRecommendations = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const response = await API.get('/food?status=Active');
        setItems(response.data);
        generateRecommendations(response.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, []);

  const generateRecommendations = (foodItems) => {
    const recs = [];
    const today = new Date();
    today.setHours(0,0,0,0);

    // Identify items close to expiry (within 3 days) or already expired
    const urgentItems = foodItems.filter(item => {
      const exp = new Date(item.expiryDate);
      exp.setHours(0,0,0,0);
      const diff = (exp - today) / (1000 * 60 * 60 * 24);
      return diff <= 3;
    });

    if (urgentItems.length > 0) {
      // Recipe suggestion based on urgent items
      const names = urgentItems.map(i => i.name.toLowerCase());
      
      recs.push({
        id: 'recipe-1',
        title: 'Quick Stir-fry / Scramble Idea',
        description: `You have some items nearing expiration: ${urgentItems.map(i => i.name).join(', ')}. Combine them into a healthy stir-fry, omelet, or casserole to minimize waste!`,
        icon: ChefHat,
        type: 'recipe',
        color: 'from-amber-500 to-orange-500'
      });

      // Individual item tips
      urgentItems.forEach((item, index) => {
        let tip = '';
        if (item.category === 'Fruits') {
          tip = `Chop up your ${item.name} and freeze it for smoothies, or use it to bake fruit-based pastries today.`;
        } else if (item.category === 'Vegetables') {
          tip = `Make a quick vegetable soup, or roast your ${item.name} in the oven with olive oil and spices to prolong viability.`;
        } else if (item.category === 'Dairy') {
          tip = `Use your ${item.name} in baking recipes or breakfast pancakes before it spoils.`;
        } else if (item.category === 'Meat') {
          tip = `Cook your ${item.name} immediately. If you can't eat it today, freeze the cooked meal for up to 3 months.`;
        } else {
          tip = `Check the quality of your ${item.name} and consider integrating it into your next meal plan.`;
        }

        recs.push({
          id: `tip-${index}`,
          title: `Preservation: ${item.name}`,
          description: tip,
          icon: Info,
          type: 'tip',
          color: 'from-blue-500 to-indigo-500'
        });
      });
    }

    // General AI Food saving tips
    recs.push({
      id: 'general-1',
      title: 'Ethylene gas separation',
      description: 'Keep ethylene-producing fruits (like bananas, apples, avocados) away from ethylene-sensitive ones (like leafy greens, carrots, potatoes) to prevent premature ripening.',
      icon: Sparkles,
      type: 'general',
      color: 'from-emerald-500 to-teal-500'
    });

    recs.push({
      id: 'general-2',
      title: 'FIFO - First In, First Out',
      description: 'Establish a "Eat Me First" box in the middle of your refrigerator for items expiring within 48 hours so family members use them first.',
      icon: Sparkles,
      type: 'general',
      color: 'from-purple-500 to-pink-500'
    });

    setRecommendations(recs);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-80px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:pl-64 py-6 px-4 md:px-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">AI Recommendations</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Smart recipes, preservation tips, and food-saving advice generated for your pantry.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {recommendations.map((rec) => {
          const IconComponent = rec.icon;
          return (
            <div key={rec.id} className="relative group overflow-hidden rounded-2xl shadow-xl transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl">
              {/* Gradient border effect */}
              <div className={`absolute inset-0 bg-gradient-to-r ${rec.color} opacity-10 group-hover:opacity-15 transition-opacity`}></div>
              
              <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-white/20 dark:border-white/5 p-6 h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-3 rounded-xl bg-gradient-to-r ${rec.color} text-white`}>
                      <IconComponent className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 block">{rec.type}</span>
                      <h3 className="text-lg font-bold text-slate-800 dark:text-white">{rec.title}</h3>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-35500 leading-relaxed mb-4">{rec.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FoodRecommendations;
