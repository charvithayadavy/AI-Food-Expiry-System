import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  Trash2, 
  Edit3, 
  Check, 
  Plus, 
  FileText, 
  Scan,
  AlertCircle,
  HelpCircle,
  FolderOpen
} from 'lucide-react';
import GlassCard from '../components/GlassCard';
import BarcodeScannerModal from '../components/BarcodeScannerModal';
import API from '../services/api';
import confetti from 'canvas-confetti';

const CATEGORIES = ['All', 'Fruits', 'Vegetables', 'Dairy', 'Meat', 'Snacks', 'Beverages', 'Others'];
const STATUSES = ['All', 'Active', 'Expired', 'Expiring Soon', 'Safe', 'Consumed', 'Wasted'];

const Inventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search, Filter, Sort state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [sortBy, setSortBy] = useState('expiryDate');

  // Modal states
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Edit form state
  const [editForm, setEditForm] = useState({
    name: '',
    category: 'Others',
    expiryDate: '',
    storageCondition: 'Fridge',
    status: 'Active',
    storageRecommendation: ''
  });

  const fetchItems = async () => {
    try {
      const response = await API.get(`/food`, {
        params: { search, category, status, sortBy }
      });
      setItems(response.data);
    } catch (err) {
      console.error(err);
      setError('Could not load inventory items.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [search, category, status, sortBy]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await API.delete(`/food/${id}`);
        fetchItems();
      } catch (err) {
        console.error(err);
        alert('Failed to delete item.');
      }
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await API.put(`/food/${id}`, { status: newStatus });
      if (newStatus === 'Consumed') {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setEditForm({
      name: item.name,
      category: item.category,
      expiryDate: item.expiryDate.split('T')[0],
      storageCondition: item.storageCondition,
      status: item.status,
      storageRecommendation: item.storageRecommendation || ''
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/food/${editingItem._id}`, editForm);
      setIsEditOpen(false);
      setEditingItem(null);
      fetchItems();
    } catch (err) {
      console.error(err);
      alert('Failed to update item.');
    }
  };

  const handleScanSuccess = (scannedData) => {
    // Redirect to add-food page with state pre-populated
    window.location.href = `/add-food?name=${encodeURIComponent(scannedData.name)}&category=${encodeURIComponent(scannedData.category)}&storageCondition=${encodeURIComponent(scannedData.storageCondition)}&barcode=${encodeURIComponent(scannedData.barcode)}`;
  };

  const handlePrint = () => {
    window.print();
  };

  const getStatusBadge = (item) => {
    if (item.status !== 'Active') {
      const classes = item.status === 'Consumed' 
        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
        : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400';
      return <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${classes}`}>{item.status}</span>;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(item.expiryDate);
    expiry.setHours(0, 0, 0, 0);

    const msPerDay = 24 * 60 * 60 * 1000;
    const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / msPerDay);

    if (diffDays < 0) {
      return <span className="bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 px-2.5 py-0.5 rounded-full text-xs font-semibold">Expired</span>;
    } else if (diffDays <= 3) {
      return <span className="bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 px-2.5 py-0.5 rounded-full text-xs font-semibold">Expiring Soon</span>;
    } else {
      return <span className="bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300 px-2.5 py-0.5 rounded-full text-xs font-semibold">Safe</span>;
    }
  };

  return (
    <div className="space-y-6 md:pl-64 py-6 px-4 md:px-8 print:pl-0 print:py-0 print:px-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">Inventory Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Add, track, filter and manage all your food items in one place.</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            onClick={() => setIsScannerOpen(true)}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg shadow-md transition-all text-sm"
          >
            <Scan className="h-4 w-4" /> Scan Barcode
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 bg-slate-700 hover:bg-slate-800 text-white font-medium py-2 px-4 rounded-lg shadow-md transition-all text-sm"
          >
            <FileText className="h-4 w-4" /> Export PDF
          </button>
          <a href="/add-food" className="glass-btn-primary flex items-center gap-1.5 text-sm">
            <Plus className="h-4 w-4" /> Add Item
          </a>
        </div>
      </div>

      {/* Printable PDF Header */}
      <div className="hidden print:block mb-8">
        <h1 className="text-2xl font-bold text-slate-900">FreshGuard AI - Food Inventory Report</h1>
        <p className="text-sm text-slate-500">Generated on {new Date().toLocaleDateString()}</p>
      </div>

      {/* Filter panel */}
      <GlassCard className="p-4 print:hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input 
              type="text" 
              placeholder="Search food by name..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 glass-input text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full glass-input text-sm py-2"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full glass-input text-sm py-2"
            >
              {STATUSES.map(stat => (
                <option key={stat} value={stat}>{stat}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full glass-input text-sm py-2"
            >
              <option value="expiryDate">Sort by Expiry Date</option>
              <option value="name">Sort by Name</option>
              <option value="createdAt">Sort by Date Added</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Inventory List */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-emerald-500"></div>
        </div>
      ) : items.length === 0 ? (
        <GlassCard className="text-center py-12 flex flex-col items-center">
          <FolderOpen className="h-12 w-12 text-slate-400 mb-3" />
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300">No items found</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm">Try modifying your filters, search criteria, or add some fresh food items.</p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {items.map((item) => (
            <GlassCard key={item._id} className="flex flex-col justify-between overflow-hidden relative border-t-4 border-t-emerald-500 print:border print:shadow-none">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white leading-tight">{item.name}</h3>
                  {getStatusBadge(item)}
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 mb-3">
                  <span>Category: <strong>{item.category}</strong></span>
                  <span>Location: <strong>{item.storageCondition}</strong></span>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-400 bg-slate-100/50 dark:bg-slate-800/40 p-2.5 rounded-lg mb-4">
                  <div className="flex justify-between mb-1">
                    <span>Purchased:</span>
                    <span>{new Date(item.purchaseDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>Expires:</span>
                    <span>{new Date(item.expiryDate).toLocaleDateString()}</span>
                  </div>
                </div>

                {item.storageRecommendation && (
                  <div className="text-xs italic text-slate-500 border-l-2 border-emerald-500 pl-2 mb-4">
                    “{item.storageRecommendation}”
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800 print:hidden">
                <div className="flex gap-1">
                  <button 
                    onClick={() => handleOpenEdit(item)}
                    className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                    title="Edit Item"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(item._id)}
                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                    title="Delete Item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {item.status === 'Active' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdateStatus(item._id, 'Consumed')}
                      className="flex items-center gap-1 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-1 px-3 rounded-lg transition-colors"
                    >
                      <Check className="h-3 w-3" /> Consumed
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(item._id, 'Wasted')}
                      className="flex items-center gap-1 text-xs bg-rose-600 hover:bg-rose-700 text-white font-medium py-1 px-3 rounded-lg transition-colors"
                    >
                      Wasted
                    </button>
                  </div>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Edit Item Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <GlassCard className="w-full max-w-md relative">
            <button 
              onClick={() => setIsEditOpen(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
            >
              <X className="h-6 w-6" />
            </button>
            <h3 className="text-xl font-bold mb-4 text-slate-800 dark:text-white">Edit Food Item</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Food Name</label>
                <input 
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full glass-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Category</label>
                  <select 
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    className="w-full glass-input"
                  >
                    {CATEGORIES.filter(c => c !== 'All').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Storage</label>
                  <select 
                    value={editForm.storageCondition}
                    onChange={(e) => setEditForm({ ...editForm, storageCondition: e.target.value })}
                    className="w-full glass-input"
                  >
                    <option value="Pantry">Pantry</option>
                    <option value="Fridge">Fridge</option>
                    <option value="Freezer">Freezer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Expiry Date</label>
                <input 
                  type="date"
                  required
                  value={editForm.expiryDate}
                  onChange={(e) => setEditForm({ ...editForm, expiryDate: e.target.value })}
                  className="w-full glass-input"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Status</label>
                <select 
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  className="w-full glass-input"
                >
                  <option value="Active">Active</option>
                  <option value="Consumed">Consumed</option>
                  <option value="Wasted">Wasted</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">AI Recommendation (optional)</label>
                <textarea 
                  value={editForm.storageRecommendation}
                  onChange={(e) => setEditForm({ ...editForm, storageRecommendation: e.target.value })}
                  className="w-full glass-input h-20 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsEditOpen(false)} className="flex-1 glass-btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 glass-btn-primary">Save Changes</button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}

      {/* Barcode Scanner Modal */}
      <BarcodeScannerModal 
        isOpen={isScannerOpen} 
        onClose={() => setIsScannerOpen(false)} 
        onScanSuccess={handleScanSuccess} 
      />
    </div>
  );
};

export default Inventory;
