import React, { useState, useEffect } from 'react';
import { Users, BarChart3, Mail, MessageSquare, Trash2, Shield, UserCheck, RefreshCw } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import API from '../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [schedulerRunning, setSchedulerRunning] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const fetchAdminData = async () => {
    try {
      const statsRes = await API.get('/admin/stats');
      setStats(statsRes.data);

      const usersRes = await API.get('/admin/users');
      setUsers(usersRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch admin dashboard data. Are you an admin?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const triggerScheduler = async () => {
    setSchedulerRunning(true);
    setMsg('');
    setError('');
    try {
      const response = await API.post('/admin/trigger-scheduler');
      setMsg(response.data.message || 'Scheduler triggered successfully!');
      fetchAdminData();
    } catch (err) {
      console.error(err);
      setError('Failed to trigger scheduler.');
    } finally {
      setSchedulerRunning(false);
    }
  };

  const handleRoleChange = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (window.confirm(`Are you sure you want to change this user's role to ${newRole}?`)) {
      try {
        await API.put(`/admin/users/${userId}/role`, { role: newRole });
        fetchAdminData();
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || 'Failed to update user role.');
      }
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? ALL of their food inventory, alerts, and settings will be permanently wiped.')) {
      try {
        await API.delete(`/admin/users/${userId}`);
        fetchAdminData();
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || 'Failed to delete user.');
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">Admin Administration</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Monitor platform statistics, manage users, and trigger scheduled tasks.</p>
        </div>
        <button
          onClick={triggerScheduler}
          disabled={schedulerRunning}
          className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-medium py-2.5 px-5 rounded-lg shadow-md transition-all text-sm"
        >
          <RefreshCw className={`h-4 w-4 ${schedulerRunning ? 'animate-spin' : ''}`} />
          Run Expiry Check Now
        </button>
      </div>

      {msg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm px-4 py-3 rounded-lg">
          {msg}
        </div>
      )}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <GlassCard className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Registered Users</p>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">{stats?.totalUsers}</h3>
          </div>
          <div className="p-3 bg-purple-100 dark:bg-purple-950/30 rounded-xl text-purple-600 dark:text-purple-400">
            <Users className="h-6 w-6" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Total Food Items</p>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">{stats?.totalFoodItems}</h3>
            <span className="text-[10px] text-slate-500">{stats?.activeFoodItems} active, {stats?.consumedFoodItems} consumed, {stats?.wastedFoodItems} wasted</span>
          </div>
          <div className="p-3 bg-emerald-100 dark:bg-emerald-950/30 rounded-xl text-emerald-600 dark:text-emerald-400">
            <BarChart3 className="h-6 w-6" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Emails Sent</p>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">{stats?.totalEmailAlerts}</h3>
          </div>
          <div className="p-3 bg-blue-100 dark:bg-blue-950/30 rounded-xl text-blue-600 dark:text-blue-400">
            <Mail className="h-6 w-6" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">SMS Sent</p>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">{stats?.totalSMSAlerts}</h3>
          </div>
          <div className="p-3 bg-teal-100 dark:bg-teal-950/30 rounded-xl text-teal-600 dark:text-teal-400">
            <MessageSquare className="h-6 w-6" />
          </div>
        </GlassCard>
      </div>

      {/* User Management Section */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Manage Platform Users</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
            <thead>
              <tr className="text-left text-xs font-semibold text-slate-400 tracking-wider">
                <th className="pb-3">Name</th>
                <th className="pb-3">Email</th>
                <th className="pb-3">Phone</th>
                <th className="pb-3">Role</th>
                <th className="pb-3">Joined</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                  <td className="py-3.5 font-medium text-slate-800 dark:text-white">{u.name}</td>
                  <td className="py-3.5 text-slate-500">{u.email}</td>
                  <td className="py-3.5 text-slate-500">{u.phone || 'N/A'}</td>
                  <td className="py-3.5">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      u.role === 'admin' 
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300' 
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 text-slate-400 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="py-3.5 text-right space-x-2">
                    <button
                      onClick={() => handleRoleChange(u._id, u.role)}
                      className="inline-flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-300 py-1.5 px-3 rounded-lg font-medium transition-colors"
                      title="Toggle Role"
                    >
                      <UserCheck className="h-3.5 w-3.5" /> Toggle Role
                    </button>
                    <button
                      onClick={() => handleDeleteUser(u._id)}
                      className="inline-flex items-center gap-1 text-xs bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 py-1.5 px-3 rounded-lg font-medium transition-colors"
                      title="Delete User"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};

export default AdminDashboard;
