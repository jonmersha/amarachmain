import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../App';
import { ShoppingCart, Info, MessageCircle, LayoutDashboard, UserCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

export const MobileAppLayout = () => {
  const { user } = useAuth();
  const location = useLocation();

  const navItems = [
    { label: 'Marketplace', icon: ShoppingCart, path: '/app' },
    { label: 'Info', icon: Info, path: '/app/info' },
    { label: 'Chat', icon: MessageCircle, path: '/app/chat' },
    { label: 'Portals', icon: LayoutDashboard, path: '/app/portals' }
  ];

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 w-full max-w-md mx-auto relative shadow-2xl overflow-hidden">
      {/* Top App Bar */}
      <div className="bg-white px-6 pt-12 pb-6 rounded-b-3xl shadow-sm z-10">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <span className="text-blue-600">Sheger</span> Gebeya
            </h1>
          </div>
          {user ? (
            <img src={user.photoURL || ''} alt="Profile" className="w-10 h-10 rounded-full border-2 border-blue-500" />
          ) : (
            <UserCircle className="w-10 h-10 text-slate-400" />
          )}
        </div>
        <div>
          <h2 className="text-lg font-semibold">
            {user ? `Welcome, ${user.displayName?.split(' ')[0]}!` : 'Welcome!'}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Explore exclusive partner products today.
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto pb-24 bg-slate-50">
        <Outlet />
      </div>

      {/* Bottom Navigation */}
      <nav className="absolute bottom-0 w-full bg-white border-t border-slate-200 px-6 py-4 flex justify-between items-center z-20 pb-safe">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path !== '/app' && location.pathname.startsWith(item.path));
          return (
            <Link 
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center gap-1 transition-all duration-300",
                isActive ? "text-blue-600 scale-110" : "text-slate-400 hover:text-slate-600"
              )}
            >
              <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};
