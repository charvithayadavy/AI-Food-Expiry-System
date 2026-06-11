import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PlusCircle, Sparkles, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import API from '../services/api';

const CATEGORIES = ['Fruits', 'Vegetables', 'Dairy', 'Meat', 'Snacks', 'Beverages', 'Others'];

const AddFood = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    name: '',
    category: 'Fruits',
    purchaseDate: new Date().toISOString().split('T')[0],
    expiryDate: '',
    storageCondition: 'Fridge',
    storageRecommendation: '',
    imageUrl: ''
  });

  const [aiPredicting, setAiPredicting] = useState(false);
  const [predictionData, setPredictionData] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Extract query parameters if redirected from barcode scanner
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const name = query.get('name');
    const category = query.get('category');
    const storageCondition = query.get('storageCondition');
    const barcode = query.get('barcode');

    if (name) {
      setFormData(prev => ({
        ...prev,
        name: name,
        category: category || 'Others',
        storageCondition: storageCondition || 'Fridge',
        storageRecommendation: barcode ? `Scanned Barcode: ${barcode}` : ''
      }));
    }
  }, [location.search]);

  const handlePredictExpiry = async () => {
    if (!formData.name) {
      setError('Please enter a food name first.');
      return;
    }
    setError('');
    setAiPredicting(true);
    try {
      const response = await API.post('/prediction/predict', {
        name: formData.name,
        category: formData.category,
        storageCondition: formData.storageCondition
      });

      const { predictedDays, recommendation, confidence } = response.data;
      
      // Calculate target date
      const date = new Date(formData.purchaseDate);
      date.setDate(date.getDate() + predictedDays);
      const calculatedExpiry = date.toISOString().split('T')[0];

      setFormData(prev => ({
        ...prev,
        expiryDate: calculatedExpiry,
        storageRecommendation: recommendation
      }));

      setPredictionData({
        days: predictedDays,
        confidence: confidence
      });
    } catch (err) {
      console.error(err);
      setError('Could not connect to AI prediction service. Please set manually.');
    } finally {
      setAiPredicting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name || !formData.expiryDate) {
      setError('Food Name and Expiry Date are required.');
      return;
    }

    try {
      await API.post('/food', {
        ...formData,
        isPredictionUsed: !!predictionData,
        confidenceScore: predictionData ? predictionData.confidence : 100
      });
      setSuccess('Food item added successfully!');
      setTimeout(() => {
        navigate('/inventory');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Error adding food item.');
    }
  };

  return (
    <div className="space-y-6 md:pl-64 py-6 px-4 md:px-8">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">Add Food Item</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Add new food manually or using smart AI predictions.</p>
        </div>
      </div>

      <div className="max-w-2xl">
        <GlassCard>
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 mb-2">Food Name *</label>
              <input
                type="text"
                placeholder="e.g. Fresh milk, Apples, Salmon"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full glass-input"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 mb-2">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full glass-input"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 mb-2">Storage Condition *</label>
                <select
                  value={formData.storageCondition}
                  onChange={(e) => setFormData({ ...formData, storageCondition: e.target.value })}
                  className="w-full glass-input"
                >
                  <option value="Pantry">Pantry</option>
                  <option value="Fridge">Fridge</option>
                  <option value="Freezer">Freezer</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 mb-2">Purchase Date</label>
                <input
                  type="date"
                  value={formData.purchaseDate}
                  onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                  className="w-full glass-input"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 mb-2">Expiry Date *</label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full glass-input"
                    required
                  />
                  <button
                    type="button"
                    onClick={handlePredictExpiry}
                    disabled={aiPredicting}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white p-2.5 rounded-lg flex items-center justify-center shadow-md transition-all shrink-0"
                    title="Predict Expiry with AI"
                  >
                    {aiPredicting ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    ) : (
                      <Sparkles className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {predictionData && (
              <div className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-400 text-xs p-3 rounded-lg flex justify-between items-center">
                <span>AI predicted <strong>{predictionData.days} days</strong> of shelf life.</span>
                <span className="font-semibold px-2 py-0.5 bg-indigo-200/50 dark:bg-indigo-950/50 rounded-full">
                  {predictionData.confidence}% confidence
                </span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 mb-2">Storage / Consuming Recommendation (optional)</label>
              <textarea
                placeholder="AI recommendation will fill automatically, or you can write your own notes."
                value={formData.storageRecommendation}
                onChange={(e) => setFormData({ ...formData, storageRecommendation: e.target.value })}
                className="w-full glass-input h-24 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 mb-2">Image URL (optional)</label>
              <input
                type="text"
                placeholder="URL of food image"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                className="w-full glass-input"
              />
            </div>

            <button type="submit" className="w-full glass-btn-primary flex justify-center items-center gap-2 py-3 mt-6 text-base">
              <PlusCircle className="h-5 w-5" /> Add to Inventory
            </button>
          </form>
        </GlassCard>
      </div>
    </div>
  );
};

export default AddFood;
