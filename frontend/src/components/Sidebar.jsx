import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  PlusCircle, 
  ListOrdered, 
  Lightbulb, 
  Bell, 
  User, 
  ShieldAlert 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Inventory', path: '/inventory', icon: ListOrdered },
    { name: 'Add Food Item', path: '/add-food', icon: PlusCircle },
    { name: 'AI Recommendations', path: '/recommendations', icon: Lightbulb },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  if (user.role === 'admin') {
    links.push({ name: 'Admin Panel', path: '/admin', icon: ShieldAlert });
  }

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="w-64 fixed left-0 top-16 bottom-0 hidden md:flex flex-col border-r border-slate-200/50 dark:border-slate-800/50 bg-white/40 dark:bg-slate-950/20 backdrop-blur-md p-4 space-y-2 overflow-y-auto">
      <div className="flex flex-col gap-1.5 py-4">
        {links.map((link) => {
          const Icon = link.icon;
          const active = isActive(link.path);
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                active 
                  ? 'bg-emerald-600/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 border-l-4 border-emerald-600 dark:border-emerald-400 pl-3' 
                  : 'text-slate-600 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/30'
              }`}
            >
              <Icon className="h-5 w-5" />
              {link.name}
            </Link>
          );
        })}
      </div>
      <div className="mt-auto p-4 border-t border-slate-200/50 dark:border-slate-800/50 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold uppercase">
          {user.name.charAt(0)}
        </div>
        <div className="overflow-hidden">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{user.name}</p>
          <span className="text-[10px] text-slate-500 capitalize">{user.role}</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
