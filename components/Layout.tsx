
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Baby, Syringe, MessageSquareMore, History, User, ShoppingBag, Globe, FolderOpen } from 'lucide-react';
import { useLanguage } from './LanguageContext';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const { language, setLanguage, dir, t } = useLanguage();

  const navItems = [
    { name: t('nav.dashboard'), icon: LayoutDashboard, path: '/' },
    { name: t('nav.growth'), icon: Baby, path: '/growth' },
    { name: t('nav.services'), icon: ShoppingBag, path: '/services' },
    { name: t('nav.vaccinations'), icon: Syringe, path: '/vaccinations' },
    { name: t('nav.files'), icon: FolderOpen, path: '/files' },
    { name: t('nav.assistant'), icon: MessageSquareMore, path: '/assistant' },
    { name: t('nav.history'), icon: History, path: '/history' },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-900 overflow-hidden">
      {/* Sidebar for Desktop */}
      <aside className={`hidden md:flex flex-col w-64 bg-white p-4 shrink-0 shadow-sm ${
        dir === 'rtl' ? 'border-l border-slate-200' : 'border-r border-slate-200'
      }`}>
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="p-2 bg-blue-600 rounded-lg text-white">
            <Baby size={28} />
          </div>
          <h1 className="font-bold text-xl text-blue-900">{t('common.logo')}</h1>
        </div>

        {/* Language Switcher */}
        <div className="mb-6 p-1 bg-slate-50 rounded-xl border border-slate-100">
          <div className="flex gap-1">
            {(['ar', 'en', 'fr'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-black uppercase transition-all ${
                  language === lang
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                {lang === 'ar' ? 'العربية' : lang === 'en' ? 'EN' : 'FR'}
              </button>
            ))}
          </div>
        </div>
        
        <nav className="space-y-2 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            const activeBorderClass = dir === 'rtl' ? 'border-r-4 border-blue-600' : 'border-l-4 border-blue-600';
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive 
                    ? `bg-blue-50 text-blue-700 font-semibold ${activeBorderClass}` 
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
              <p className="text-xs text-slate-500">{t('common.parent')}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto h-screen p-4 md:p-8">
        {/* Mobile Language Switcher Quick Access */}
        <div className="md:hidden flex justify-between items-center bg-white p-3 rounded-2xl mb-4 border border-slate-150 shadow-sm">
          <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Globe className="text-blue-600" size={16} /> Language / اللغة
          </span>
          <div className="flex gap-1 p-0.5 bg-slate-100 rounded-lg">
            {(['ar', 'en', 'fr'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`px-3 py-1 rounded-md text-[10px] font-black uppercase transition-all ${
                  language === lang ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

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
