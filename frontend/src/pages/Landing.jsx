import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Sparkles, Bell, BarChart3, ScanLine } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';

const Landing = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-[calc(100vh-64px)] relative overflow-hidden flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background blobs for premium glassmorphism feel */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse" style={{ animationDuration: '8s' }}></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-sky-400/20 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse" style={{ animationDuration: '12s' }}></div>

      <div className="max-w-4xl text-center space-y-6 z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 dark:bg-emerald-950/30 border border-emerald-200/50 dark:border-emerald-800/30 text-emerald-800 dark:text-emerald-400 text-sm font-medium mb-4">
          <Sparkles className="h-4 w-4" />
          <span>Intelligent Food Expiry Management</span>
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
          Protect Your Pocket &<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-400">
            Save Our Planet
          </span>
        </h1>
        
        <p className="max-w-2xl mx-auto text-lg sm:text-xl text-slate-600 dark:text-slate-400 font-light">
          FreshGuard AI uses intelligent predictive modeling to monitor your pantry and fridge. Get automated SMS & Email alerts before food expires.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
          {user ? (
            <Link to="/dashboard" className="glass-btn-primary text-lg px-8 py-3">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/register" className="glass-btn-primary text-lg px-8 py-3">
                Get Started Free
              </Link>
              <Link to="/login" className="glass-btn-secondary text-lg px-8 py-3 border border-slate-300 dark:border-slate-700">
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Feature section */}
      <div className="max-w-7xl mx-auto mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-4 z-10">
        <GlassCard className="flex flex-col items-center text-center p-8 hover:-translate-y-1 transition-all duration-300">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
            <Sparkles className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">AI Expiry Predictor</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Scan or enter food. Our intelligent system predicts estimated shelf life based on storage conditions.
          </p>
        </GlassCard>

        <GlassCard className="flex flex-col items-center text-center p-8 hover:-translate-y-1 transition-all duration-300">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
            <Bell className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">Smart Reminders</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Get SMS & Email alerts 7, 3, or 1 day before expiration so nothing goes to waste.
          </p>
        </GlassCard>

        <GlassCard className="flex flex-col items-center text-center p-8 hover:-translate-y-1 transition-all duration-300">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4">
            <BarChart3 className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">Waste Analytics</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Visualize your carbon footprint reduction and see how much money you save on monthly groceries.
          </p>
        </GlassCard>

        <GlassCard className="flex flex-col items-center text-center p-8 hover:-translate-y-1 transition-all duration-300">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center text-purple-600 dark:text-purple-400 mb-4">
            <ScanLine className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">Barcode Scanner</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Scan item barcodes directly using your camera to automatically detect names and details.
          </p>
        </GlassCard>
      </div>
    </div>
  );
};

export default Landing;
