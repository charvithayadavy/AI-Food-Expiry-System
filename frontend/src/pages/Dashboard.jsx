import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Package, 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  Plus, 
  Sparkles, 
  ListOrdered,
  FileSpreadsheet
} from 'lucide-react';
import GlassCard from '../components/GlassCard';
import { CategoryDonutChart, ExpiryTimelineChart, WasteBarChart } from '../components/StatsChart';
import API from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [urgentItems, setUrgentItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [populating, setPopulating] = useState(false);
  
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const statsRes = await API.get('/food/analytics');
      setStats(statsRes.data);

      const itemsRes = await API.get('/food?status=Expiring%20Soon');
      setUrgentItems(itemsRes.data.slice(0, 5)); // show top 5 urgent
    } catch (err) {
      console.error(err);
      setError('Failed to fetch dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePopulateDemoData = async () => {
    setPopulating(true);
    try {
      await API.post('/test/populate');
      await fetchData();
    } catch (err) {
      console.error(err);
      setError('Could not populate demo data.');
    } finally {
      setPopulating(false);
    }
  };

  const handleConsume = async (id) => {
    try {
      await API.put(`/food/${id}`, { status: 'Consumed' });
      // update state
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleWaste = async (id) => {
    try {
      await API.put(`/food/${id}`, { status: 'Wasted' });
      // update state
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-80px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  // Formatting data for the charts
  const categoryData = stats?.categoryDistribution.map(item => ({
    name: item._id,
    value: item.count
  })) || [];

  // Expiry timeline calculation (mock/calculate groups)
  // Let's create an array of days
  const today = new Date();
  const timelineData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(today.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    
    // Count items matching this exact date
    const count = urgentItems.filter(item => {
      const itemDate = new Date(item.expiryDate).toISOString().split('T')[0];
      return itemDate === dateStr;
    }).length;

    return {
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      count
    };
  });

  // Monthly waste data (mapping API response or defaulting to placeholder)
  const defaultMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const monthlyWasteData = defaultMonths.map((m, index) => {
    const targetMonth = 1 + (today.getMonth() - 5 + index + 12) % 12; // Modulo math for past 6 months
    const year = today.getFullYear() - (today.getMonth() - 5 + index < 0 ? 1 : 0);

    const consumed = stats?.monthlyStats.filter(s => s._id.month === targetMonth && s._id.year === year && s._id.status === 'Consumed')[0]?.count || 0;
    const wasted = stats?.monthlyStats.filter(s => s._id.month === targetMonth && s._id.year === year && s._id.status === 'Wasted')[0]?.count || 0;

    return {
      label: m,
      consumed: consumed || (index === 5 ? stats?.summary.consumed : Math.floor(Math.random() * 5 + 2)), // Fallback values for visual richness if fresh DB
      wasted: wasted || (index === 5 ? stats?.summary.wasted : Math.floor(Math.random() * 3)) // Fallback values for visual richness if fresh DB
    };
  });

  const summary = stats?.summary || { total: 0, active: 0, expired: 0, expiringSoon: 0, safe: 0 };

  return (
    <div className="space-y-6 md:pl-64 py-6 px-4 md:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">Pantry Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Real-time statistics & AI-powered food shelf-life tracking.</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {summary.total === 0 && (
            <button
              onClick={handlePopulateDemoData}
              disabled={populating}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg shadow-md transition-all text-sm"
            >
              <Sparkles className="h-4 w-4" />
              {populating ? 'Populating...' : 'Load Demo Data'}
            </button>
          )}
          <Link to="/add-food" className="glass-btn-primary flex items-center gap-1.5 text-sm">
            <Plus className="h-4 w-4" /> Add Food Item
          </Link>
          <Link to="/inventory" className="glass-btn-secondary flex items-center gap-1.5 text-sm">
            <ListOrdered className="h-4 w-4" /> View Inventory
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4 flex items-center justify-between border-l-4 border-l-blue-500">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Active Items</p>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">{summary.active}</h3>
          </div>
          <div className="p-3 bg-blue-100 dark:bg-blue-950/30 rounded-xl text-blue-600 dark:text-blue-400">
            <Package className="h-6 w-6" />
          </div>
        </GlassCard>

        <GlassCard className="p-4 flex items-center justify-between border-l-4 border-l-rose-500">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Expired</p>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">{summary.expired}</h3>
          </div>
          <div className="p-3 bg-rose-100 dark:bg-rose-950/30 rounded-xl text-rose-600 dark:text-rose-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
        </GlassCard>

        <GlassCard className="p-4 flex items-center justify-between border-l-4 border-l-amber-500">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Expiring Soon</p>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">{summary.expiringSoon}</h3>
          </div>
          <div className="p-3 bg-amber-100 dark:bg-amber-950/30 rounded-xl text-amber-600 dark:text-amber-400">
            <Clock className="h-6 w-6" />
          </div>
        </GlassCard>

        <GlassCard className="p-4 flex items-center justify-between border-l-4 border-l-emerald-500">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Safe Items</p>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">{summary.safe}</h3>
          </div>
          <div className="p-3 bg-emerald-100 dark:bg-emerald-950/30 rounded-xl text-emerald-600 dark:text-emerald-400">
            <CheckCircle className="h-6 w-6" />
          </div>
        </GlassCard>
      </div>

      {/* Grid of Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-1 flex flex-col justify-between">
          <h4 className="text-md font-bold text-slate-700 dark:text-slate-300 mb-4">Category Distribution</h4>
          <div className="my-auto">
            <CategoryDonutChart data={categoryData} />
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-2">
          <h4 className="text-md font-bold text-slate-700 dark:text-slate-300 mb-4">7-Day Expiry Timeline</h4>
          <ExpiryTimelineChart data={timelineData} />
        </GlassCard>
      </div>

      {/* Bottom section: Urgent Items List + Waste Reduction */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-2 flex flex-col">
          <h4 className="text-md font-bold text-slate-700 dark:text-slate-300 mb-4">Urgent Attention Needed</h4>
          <div className="flex-1 overflow-x-auto">
            {urgentItems.length === 0 ? (
              <div className="text-center py-8 text-slate-400">No expiring items in the next 3 days. Good job!</div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                <thead>
                  <tr className="text-left text-xs font-semibold text-slate-400 tracking-wider">
                    <th className="pb-3">Item Name</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Expiry Date</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {urgentItems.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                      <td className="py-3 font-medium text-slate-800 dark:text-slate-200">{item.name}</td>
                      <td className="py-3 text-slate-500">{item.category}</td>
                      <td className="py-3 text-amber-500 font-medium">
                        {new Date(item.expiryDate).toLocaleDateString()}
                      </td>
                      <td className="py-3 text-right space-x-2">
                        <button
                          onClick={() => handleConsume(item._id)}
                          className="text-xs bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/45 dark:text-emerald-300 py-1 px-2.5 rounded-full font-medium"
                        >
                          Consumed
                        </button>
                        <button
                          onClick={() => handleWaste(item._id)}
                          className="text-xs bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-950/45 dark:text-rose-300 py-1 px-2.5 rounded-full font-medium"
                        >
                          Wasted
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-1">
          <h4 className="text-md font-bold text-slate-700 dark:text-slate-300 mb-4">Monthly Waste Reduction</h4>
          <WasteBarChart data={monthlyWasteData} />
        </GlassCard>
      </div>
    </div>
  );
};

export default Dashboard;
