
import React from 'react';
import { User, UserRole } from '../types';

interface SidebarProps {
  activeView: string;
  setView: (view: string) => void;
  onLogout: () => void;
  user: User;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setView, onLogout, user }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'fa-tachometer-alt' },
    { id: 'trainees', label: 'Trainees', icon: 'fa-users' },
    { id: 'instructors', label: 'Instructors', icon: 'fa-chalkboard-teacher' },
    { id: 'upload', label: 'Data Upload', icon: 'fa-cloud-arrow-up' },
    { id: 'verification', label: 'Verification', icon: 'fa-circle-check' },
    { id: 'users', label: 'Users', icon: 'fa-user-gear', roles: [UserRole.ADMIN] },
    { id: 'reports', label: 'Reports', icon: 'fa-chart-pie' },
  ];

  const shareApp = () => {
    const appUrl = window.location.href.split('?')[0];
    navigator.clipboard.writeText(appUrl);
    alert("Application Link Copied! Ab aap ise WhatsApp par paste kar sakte hain.");
  };

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 h-screen fixed left-0 top-0 flex flex-col shadow-2xl z-20">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
          <i className="fa-solid fa-graduation-cap"></i>
        </div>
        <span className="font-bold text-lg text-white">ITI Tracker</span>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          if (item.roles && !item.roles.includes(user.role)) return null;
          
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
                isActive 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <i className={`fa-solid ${item.icon} w-5`}></i>
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-3">
        <button 
          onClick={shareApp}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-xl bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600/20 transition-all border border-emerald-500/20"
        >
          <i className="fa-solid fa-share-nodes w-5"></i>
          <span className="font-bold text-sm uppercase tracking-widest text-[10px]">Share App Link</span>
        </button>

        <div className="bg-slate-800/50 p-4 rounded-2xl">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Signed in as</p>
          <p className="text-sm font-semibold text-white truncate">{user.name}</p>
          <p className="text-xs text-blue-400 mt-1">{user.role.toUpperCase()}</p>
        </div>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all"
        >
          <i className="fa-solid fa-right-from-bracket w-5"></i>
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
