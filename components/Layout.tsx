
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Baby, Syringe, MessageSquareMore, History, User, ShoppingBag } from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { name: 'الرئيسية', icon: LayoutDashboard, path: '/' },
    { name: 'متابعة النمو', icon: Baby, path: '/growth' },
    { name: 'التطوير والخدمات', icon: ShoppingBag, path: '/services' },
    { name: 'التطيعمات', icon: Syringe, path: '/vaccinations' },
    { name: 'المساعد الذكي', icon: MessageSquareMore, path: '/assistant' },
    { name: 'السجل الطبي', icon: History, path: '/history' },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-900 overflow-hidden">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-l border-slate-200 p-4 shrink-0 shadow-sm">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="p-2 bg-blue-600 rounded-lg text-white">
            <Baby size={28} />
          </div>
          <h1 className="font-bold text-xl text-blue-900">صحة طفلي</h1>
        </div>
        
        <nav className="space-y-2 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive 
                    ? 'bg-blue-50 text-blue-700 font-semibold border-r-4 border-blue-600' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center text-blue-800">
              <User size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold">أحمد بن علي</p>
              <p className="text-xs text-slate-500">ولي الأمر</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto h-screen p-4 md:p-8">
        <div className="max-w-6xl mx-auto pb-24 md:pb-0">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-3 z-50">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 ${
                isActive ? 'text-blue-600' : 'text-slate-500'
              }`}
            >
              <Icon size={22} />
              <span className="text-[10px]">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Layout;
