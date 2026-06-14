import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Package, LogOut, LayoutDashboard } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
  const { logout, user } = useContext(AuthContext);

  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Products', path: '/products', icon: Package },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col h-screen fixed left-0 top-0 z-30 font-sans shadow-xl">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="bg-brand-600 p-2 rounded-xl text-white shadow-lg shadow-brand-600/30">
          <LayoutDashboard className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-extrabold text-white text-lg tracking-tight font-sans">Stockify</h1>
          <p className="text-xs text-slate-500 font-medium">Product Dashboard</p>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                isActive
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20'
                  : 'hover:bg-slate-800/60 hover:text-white text-slate-400'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`w-5 h-5 shrink-0 transition-colors duration-300 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User / Footer Area */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-slate-800/40 transition-colors">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shrink-0 uppercase shadow-inner">
              {user?.email ? user.email.charAt(0) : 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Signed In As</p>
              <p className="text-sm font-semibold text-slate-300 truncate font-sans select-all" title={user?.email}>
                {user?.email || 'User'}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            title="Log Out"
            className="p-2 rounded-lg hover:bg-rose-500/10 hover:text-rose-400 text-slate-400 transition-colors shrink-0"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
