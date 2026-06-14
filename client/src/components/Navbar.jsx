import React, { useContext } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { Search, Bell, User as UserIcon, LogOut } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { logout, user } = useContext(AuthContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const searchQuery = searchParams.get('search') || '';

  const handleSearchChange = (e) => {
    const value = e.target.value;
    
    if (location.pathname !== '/products') {
      // Navigate to products page with search query
      navigate(`/products?search=${encodeURIComponent(value)}`);
    } else {
      // Update existing search params
      if (value) {
        setSearchParams({ search: value });
      } else {
        searchParams.delete('search');
        setSearchParams(searchParams);
      }
    }
  };

  return (
    <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-20 font-sans shadow-sm backdrop-blur-md bg-white/95">
      {/* Search Input Section */}
      <div className="w-96 relative group">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-600 transition-colors">
          <Search className="w-4.5 h-4.5 stroke-[2.5]" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Search products, brands, or categories..."
          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 focus:outline-none focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all duration-300"
        />
      </div>

      {/* Profile & Controls Section */}
      <div className="flex items-center gap-6">
        {/* Notifications */}
        <button 
          title="Notifications"
          className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all duration-300 relative border border-slate-100 hover:border-slate-200"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-500 rounded-full ring-2 ring-white"></span>
        </button>

        {/* Divider */}
        <div className="h-6 w-px bg-slate-200"></div>

        {/* User Card */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-sm font-bold text-slate-800 leading-tight">Admin User</span>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
              Verified
            </span>
          </div>
          
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 p-[2px] shadow-md shadow-brand-600/10">
            <div className="w-full h-full rounded-[10px] bg-slate-900 flex items-center justify-center text-white font-bold text-sm uppercase">
              {user?.email ? user.email.charAt(0) : 'A'}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
