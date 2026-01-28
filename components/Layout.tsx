import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { name: 'Vista General', path: '/', icon: '⊞' },
  { name: 'Transacciones', path: '/transactions', icon: '⇄' },
  { name: 'Cuentas', path: '/accounts', icon: '🏛️' },
  { name: 'Inversiones', path: '/investments', icon: '📈' },
  { name: 'Presupuestos', path: '/budget', icon: '📅' },
  { name: 'Alertas', path: '/alerts', icon: '🔔' },
  { name: 'Fimobu AI', path: '/ai', icon: '✨' },
];

interface LayoutProps {
  children: React.ReactNode;
  user: any;
  onLogout: () => void;
  daysLeft: number;
  plan: string;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, daysLeft, plan }) => {
  const location = useLocation();
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f8fafc] dark:bg-slate-950 transition-colors duration-300">
      {/* Sidebar */}
      <nav className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 h-screen sticky top-0 border-r border-slate-100 dark:border-slate-800 transition-colors">
        <div className="p-8 flex items-center space-x-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black">F</div>
          <h1 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">Fimobu</h1>
        </div>
        
        <div className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 p-4 rounded-2xl transition-all group ${
                location.pathname === item.path 
                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <span className={`text-xl ${location.pathname === item.path ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-300 dark:text-slate-600 group-hover:text-slate-400 dark:group-hover:text-slate-400'}`}>
                {item.icon}
              </span>
              <span className="text-sm">{item.name}</span>
            </Link>
          ))}
        </div>

        <div className="p-6 space-y-4 border-t border-slate-50 dark:border-slate-800">
           {plan !== 'premium' && (
             <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-2xl border border-amber-100 dark:border-amber-800/50">
                <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Periodo Activo</p>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400">Quedan <span className="text-amber-600">{daysLeft} días</span></p>
             </div>
           )}

           <div className="flex items-center justify-between px-2">
             <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Oscuro</span>
             <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`w-10 h-5 rounded-full relative transition-colors focus:outline-none ${isDarkMode ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`}
             >
               <div className={`absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm transition-all duration-300 ${isDarkMode ? 'left-6' : 'left-1'}`} />
             </button>
           </div>
           
           <div className="space-y-2">
             <Link to="/profile" className="flex items-center space-x-3 text-slate-600 dark:text-slate-400 p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl cursor-pointer transition-colors group">
                <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  {user.name.substring(0,2).toUpperCase()}
                </div>
                <span className="text-xs font-bold uppercase tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate max-w-[120px]">{user.name}</span>
             </Link>
             <button onClick={onLogout} className="w-full text-left p-2 text-[10px] font-black text-rose-500 hover:bg-rose-50 rounded-xl uppercase tracking-widest transition-colors">
               Cerrar Sesión
             </button>
           </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        <header className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 p-4 flex justify-between items-center sticky top-0 z-50 transition-colors">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center text-white text-[10px] font-black">F</div>
            <h1 className="text-sm font-black text-slate-900 dark:text-white">Fimobu</h1>
          </div>
          <Link to="/profile" className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase">{user.name.substring(0,2)}</Link>
        </header>

        <main className="flex-1 p-4 md:p-10 max-w-7xl w-full mx-auto dark:text-slate-100 transition-colors">
          {children}
        </main>
      </div>

      {/* Mobile Navigation (Bottom) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex justify-around p-2 z-50 transition-colors">
        {navItems.slice(0, 5).map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center p-2 rounded-xl transition-colors ${
              location.pathname === item.path ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-300 dark:text-slate-600'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-[8px] font-bold uppercase mt-1 tracking-tighter">{item.name}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default Layout;