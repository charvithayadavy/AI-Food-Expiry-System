import React, { useState, useEffect } from 'react';
import { Bell, CheckCheck, Trash2, Calendar, ShieldAlert, AlertTriangle } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import API from '../services/api';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchNotifications = async () => {
    try {
      const response = await API.get('/notifications');
      setNotifications(response.data);
    } catch (err) {
      console.error(err);
      setError('Could not load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await API.put('/notifications/read-all');
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearAll = async () => {
    if (window.confirm('Clear all notifications? This action cannot be undone.')) {
      try {
        await API.delete('/notifications');
        fetchNotifications();
      } catch (err) {
        console.error(err);
      }
    }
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">Notification Center</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage and track your food expiration alerts and system updates.</p>
        </div>
        
        {notifications.length > 0 && (
          <div className="flex gap-2">
            <button
              onClick={handleMarkAllRead}
              className="flex items-center gap-1.5 bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-medium py-2 px-4 rounded-lg text-sm transition-all"
            >
              <CheckCheck className="h-4 w-4" /> Mark All Read
            </button>
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition-all"
            >
              <Trash2 className="h-4 w-4" /> Clear All
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="max-w-4xl space-y-4">
        {notifications.length === 0 ? (
          <GlassCard className="text-center py-12 flex flex-col items-center">
            <Bell className="h-12 w-12 text-slate-400 mb-3" />
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300">No new notifications</h3>
            <p className="text-sm text-slate-500 mt-1">We'll alert you here when items in your inventory are nearing their expiry date.</p>
          </GlassCard>
        ) : (
          notifications.map((notif) => (
            <div 
              key={notif._id} 
              className={`p-5 rounded-2xl border transition-all duration-200 flex items-start justify-between gap-4 ${
                notif.isRead 
                  ? 'bg-white/30 dark:bg-slate-900/20 border-slate-200/40 dark:border-slate-800/30 opacity-75' 
                  : 'bg-white/80 dark:bg-slate-900/60 border-emerald-500/20 dark:border-emerald-500/10 shadow-md ring-1 ring-emerald-500/5'
              }`}
            >
              <div className="flex gap-4">
                <div className={`p-2.5 rounded-xl mt-0.5 ${
                  notif.type === 'Expired' 
                    ? 'bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400' 
                    : 'bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                }`}>
                  {notif.type === 'Expired' ? <ShieldAlert className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-white">{notif.title}</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{notif.message}</p>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{new Date(notif.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {!notif.isRead && (
                <button
                  onClick={() => handleMarkAsRead(notif._id)}
                  className="text-xs bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 py-1.5 px-3 rounded-lg font-medium transition-colors shrink-0"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
