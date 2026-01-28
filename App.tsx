import React, { useState, useMemo, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import { ResumenGeneral, MesActualCard } from './components/SummaryCards';
import { CashFlowChart, DailyBarChart } from './components/Charts';
import { ImportWizard } from './components/ImportWizard';
import { ReceiptScanner } from './components/ReceiptScanner';
import { 
  INITIAL_ACCOUNTS, 
  MOCK_TRANSACTIONS, 
  MOCK_INVESTMENTS, 
  MOCK_ALERTS,
  CATEGORIES,
  SUPPORTED_CURRENCIES
} from './constants';
import { AccountType, Transaction, InvestmentAsset, Account, CurrencyCode, FinancialAlert } from './types';
import { autoCategorize, getFinancialInsight } from './services/geminiService';

// --- LOGICA DE AUTH Y SUSCRIPCION ---
interface UserAuth {
  id: string;
  name: string;
  email: string;
  joinedDate: string;
  plan: 'trial' | 'extended_basic' | 'premium';
}

const getDaysBetween = (d1: Date, d2: Date) => {
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const AuthPage = ({ onLogin }: { onLogin: (u: UserAuth) => void }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: UserAuth = {
      id: Math.random().toString(36).substr(2, 9),
      name: name || 'Usuario Fimobu',
      email: email,
      joinedDate: new Date().toISOString(),
      plan: 'trial'
    };
    onLogin(newUser);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
      <div className="bg-white dark:bg-slate-900 p-10 rounded-[48px] shadow-2xl w-full max-w-md border border-slate-100 dark:border-slate-800 animate-in zoom-in duration-500">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-indigo-600 rounded-[22px] mx-auto mb-6 flex items-center justify-center text-white text-3xl font-black shadow-xl shadow-indigo-100 dark:shadow-none">F</div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Fimobu</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Finanzas 360° potenciadas por AI</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && <input required placeholder="Nombre completo" className="w-full p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold dark:text-white border-2 border-transparent focus:border-indigo-500 transition-all" value={name} onChange={e => setName(e.target.value)} />}
          <input required type="email" placeholder="Email" className="w-full p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold dark:text-white border-2 border-transparent focus:border-indigo-500 transition-all" value={email} onChange={e => setEmail(e.target.value)} />
          <input required type="password" placeholder="Contraseña" className="w-full p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold dark:text-white border-2 border-transparent focus:border-indigo-500 transition-all" />
          <button type="submit" className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-lg shadow-[0_0_20px_rgba(79,70,229,0.5)] hover:bg-indigo-700 transition-all">
            {isSignup ? 'Empezar 30 días gratis' : 'Iniciar Sesión'}
          </button>
        </form>
        <button onClick={() => setIsSignup(!isSignup)} className="w-full mt-8 text-center text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors">
          {isSignup ? '¿Ya tienes cuenta? Entra aquí' : '¿Nuevo en Fimobu? Regístrate'}
        </button>
      </div>
    </div>
  );
};

// --- PAGINAS PRINCIPALES ---

const Dashboard = ({ accounts, transactions, isAiEnabled }: { accounts: Account[], transactions: Transaction[], isAiEnabled: boolean }) => {
  const stats = useMemo(() => {
    const assets = accounts.filter(a => a.type === AccountType.ASSET).reduce((sum, a) => sum + a.balance, 0);
    const liabilities = accounts.filter(a => a.type === AccountType.LIABILITY).reduce((sum, a) => sum + a.balance, 0);
    const monthlyIncome = transactions.filter(t => t.category === 'Ingresos').reduce((sum, t) => sum + t.amount, 0);
    const monthlyExpenses = transactions.filter(t => t.category !== 'Ingresos').reduce((sum, t) => sum + t.amount, 0);
    return { netWorth: assets - liabilities, monthlyIncome, monthlyExpenses };
  }, [accounts, transactions]);

  return (
    <div className="animate-in fade-in duration-500 space-y-6 pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ResumenGeneral data={stats} />
        <MesActualCard title="ESTE MES" income={stats.monthlyIncome} expense={stats.monthlyExpenses} />
        <MesActualCard title="FLUJO DE CAJA" income={stats.monthlyIncome} expense={stats.monthlyExpenses} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase mb-8">Evolución de Activos</h3>
          <CashFlowChart data={[
            { name: 'Ene', amount: 10000 }, { name: 'Feb', amount: 11200 }, { name: 'Mar', amount: 10800 },
            { name: 'Abr', amount: 12400 }, { name: 'May', amount: 13627 },
          ]} />
        </div>
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[24px] border border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-black text-slate-400 uppercase mb-4 tracking-widest">Cuentas Proactivas</h3>
            <div className="space-y-4">
              {accounts.slice(0, 4).map(acc => (
                <div key={acc.id} className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{acc.icon}</span>
                    <span className="font-bold text-sm text-slate-700 dark:text-slate-300">{acc.name}</span>
                  </div>
                  <span className={`font-black ${acc.type === AccountType.LIABILITY ? 'text-rose-500' : 'text-emerald-600'}`}>${acc.balance.toLocaleString()}</span>
                </div>
              ))}
            </div>
            <Link to="/accounts" className="block text-center mt-6 text-[10px] font-black text-indigo-600 uppercase tracking-widest">Ver Todas</Link>
          </div>
          {!isAiEnabled && (
            <div className="bg-indigo-600 p-6 rounded-[28px] text-white shadow-xl">
              <p className="text-[10px] font-black uppercase mb-1">✨ Fimobu Premium</p>
              <p className="text-xs font-bold mb-4 opacity-90 leading-relaxed">Libera el poder de la IA para predecir tus ahorros.</p>
              <Link to="/profile" className="block text-center bg-white text-indigo-600 py-2 rounded-xl font-black text-[10px] shadow-[0_0_15px_rgba(255,255,255,0.4)]">MEJORAR</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AccountsPage = ({ accounts, onUpdate }: { accounts: Account[], onUpdate: (accs: Account[]) => void }) => {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newAcc: Account = {
      id: editing?.id || Math.random().toString(36).substr(2, 9),
      name: formData.get('name') as string,
      type: formData.get('type') as AccountType,
      balance: Number(formData.get('balance')),
      currency: formData.get('currency') as CurrencyCode,
      icon: formData.get('icon') as string,
    };
    if (editing) onUpdate(accounts.map(a => a.id === editing.id ? newAcc : a));
    else onUpdate([...accounts, newAcc]);
    setShowModal(false);
    setEditing(null);
  };

  const assets = useMemo(() => accounts.filter(a => a.type === AccountType.ASSET).reduce((sum, a) => sum + a.balance, 0), [accounts]);
  const liabilities = useMemo(() => accounts.filter(a => a.type === AccountType.LIABILITY).reduce((sum, a) => sum + a.balance, 0), [accounts]);
  const netWorth = assets - liabilities;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Mis Cuentas</h2>
        <button 
          onClick={() => setShowModal(true)} 
          className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-black shadow-[0_0_20px_rgba(79,70,229,0.5)] hover:bg-indigo-700 transition-all active:scale-95"
        >
          + Nueva Cuenta
        </button>
      </div>

      {/* Summary Stats Rows */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-[#0f172a] dark:bg-slate-900 p-10 rounded-[40px] border border-slate-800 shadow-2xl transition-transform hover:scale-[1.02]">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">PATRIMONIO NETO</p>
           <p className="text-4xl font-black text-white">${netWorth.toLocaleString()}</p>
        </div>
        <div className="bg-[#0f172a] dark:bg-slate-900 p-10 rounded-[40px] border border-slate-800 shadow-2xl transition-transform hover:scale-[1.02]">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">ACTIVOS</p>
           <p className="text-4xl font-black text-emerald-500">${assets.toLocaleString()}</p>
        </div>
        <div className="bg-[#0f172a] dark:bg-slate-900 p-10 rounded-[40px] border border-slate-800 shadow-2xl transition-transform hover:scale-[1.02]">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">DEUDAS</p>
           <p className="text-4xl font-black text-rose-500">-${liabilities.toLocaleString()}</p>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white dark:bg-slate-900/40 rounded-[40px] border border-slate-100 dark:border-slate-800/60 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800/60">
              <th className="px-10 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">CUENTA</th>
              <th className="px-10 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">TIPO</th>
              <th className="px-10 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">BALANCE</th>
              <th className="px-10 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] text-right">ACCIONES</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
            {accounts.map(acc => (
              <tr key={acc.id} className="hover:bg-slate-50 dark:hover:bg-indigo-900/10 transition-colors group">
                <td className="px-10 py-8">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl bg-slate-50 dark:bg-slate-800 w-12 h-12 flex items-center justify-center rounded-2xl shadow-sm">{acc.icon || '🏦'}</span>
                    <span className="font-bold text-lg text-slate-800 dark:text-slate-100">{acc.name}</span>
                  </div>
                </td>
                <td className="px-10 py-8">
                  <span className="text-xs font-black text-slate-400 dark:text-slate-500 tracking-widest uppercase">
                    {acc.type}
                  </span>
                </td>
                <td className={`px-10 py-8 font-black text-xl ${
                  acc.type === AccountType.LIABILITY || acc.type === AccountType.EXPENSE ? 'text-rose-500' : 'text-emerald-500'
                }`}>
                  {acc.type === AccountType.LIABILITY ? '-' : ''}${acc.balance.toLocaleString()}
                </td>
                <td className="px-10 py-8 text-right">
                  <div className="flex justify-end gap-6">
                    <button 
                      onClick={() => { setEditing(acc); setShowModal(true); }} 
                      className="text-xs font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-widest hover:underline"
                    >
                      Editar
                    </button>
                    <button 
                      onClick={() => { if(confirm('¿Seguro que deseas eliminar esta cuenta?')) onUpdate(accounts.filter(a => a.id !== acc.id)) }} 
                      className="text-xs font-black text-rose-500 uppercase tracking-widest hover:underline"
                    >
                      Borrar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 p-12 rounded-[56px] w-full max-w-lg shadow-2xl space-y-8 animate-in zoom-in duration-300">
            <div className="flex justify-between items-center">
              <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{editing ? 'Editar Cuenta' : 'Nueva Cuenta'}</h3>
              <button type="button" onClick={() => { setShowModal(false); setEditing(null); }} className="text-slate-300 hover:text-slate-500 text-2xl font-black">✕</button>
            </div>
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Nombre de la Cuenta</label>
                <input name="name" defaultValue={editing?.name} placeholder="ej. Chase Checking o Visa Gold" required className="w-full p-5 bg-slate-50 dark:bg-slate-800 rounded-[24px] outline-none font-bold text-slate-800 dark:text-white border-2 border-transparent focus:border-indigo-500 transition-all" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Tipo de Cuenta</label>
                  <select name="type" defaultValue={editing?.type || AccountType.ASSET} className="w-full p-5 bg-slate-50 dark:bg-slate-800 rounded-[24px] outline-none font-bold text-slate-800 dark:text-white appearance-none cursor-pointer border-2 border-transparent focus:border-indigo-500 transition-all">
                    <option value={AccountType.ASSET}>Activo (Ahorro/Corriente)</option>
                    <option value={AccountType.LIABILITY}>Deuda (Crédito/Préstamo)</option>
                    <option value={AccountType.INCOME}>Fuente de Ingreso</option>
                    <option value={AccountType.EXPENSE}>Categoría de Gasto</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Icono (Emoji)</label>
                  <input name="icon" defaultValue={editing?.icon || '🏦'} placeholder="Icono (Emoji)" className="w-full p-5 bg-slate-50 dark:bg-slate-800 rounded-[24px] outline-none font-bold text-slate-800 dark:text-white text-center text-2xl border-2 border-transparent focus:border-indigo-500 transition-all" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Balance Inicial</label>
                  <input name="balance" type="number" step="0.01" defaultValue={editing?.balance} placeholder="0.00" required className="w-full p-5 bg-slate-50 dark:bg-slate-800 rounded-[24px] outline-none font-bold text-slate-800 dark:text-white border-2 border-transparent focus:border-indigo-500 transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Moneda</label>
                  <select name="currency" defaultValue={editing?.currency || 'USD'} className="w-full p-5 bg-slate-50 dark:bg-slate-800 rounded-[24px] outline-none font-bold text-slate-800 dark:text-white appearance-none cursor-pointer border-2 border-transparent focus:border-indigo-500 transition-all">
                    {SUPPORTED_CURRENCIES.map(curr => <option key={curr.code} value={curr.code}>{curr.code}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-4 pt-4">
              <button type="button" onClick={() => { setShowModal(false); setEditing(null); }} className="flex-1 py-5 font-black text-slate-400 dark:text-slate-500 hover:text-slate-600 transition-colors uppercase tracking-widest text-xs">Cancelar</button>
              <button type="submit" className="flex-1 bg-indigo-600 text-white py-5 rounded-[24px] font-black shadow-[0_0_25px_rgba(79,70,229,0.5)] hover:bg-indigo-700 transition-all uppercase tracking-widest text-xs">Guardar Cuenta</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

const InvestmentsPage = ({ investments, onUpdate }: { investments: InvestmentAsset[], onUpdate: (invs: InvestmentAsset[]) => void }) => {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<InvestmentAsset | null>(null);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newInv: InvestmentAsset = {
      id: editing?.id || Math.random().toString(36).substr(2, 9),
      ticker: (formData.get('ticker') as string).toUpperCase(),
      name: formData.get('name') as string,
      quantity: Number(formData.get('quantity')),
      costBasis: Number(formData.get('costBasis')),
      currentPrice: Number(formData.get('currentPrice')),
      currency: 'USD',
      type: formData.get('type') as any,
    };
    if (editing) onUpdate(investments.map(i => i.id === editing.id ? newInv : i));
    else onUpdate([...investments, newInv]);
    setShowModal(false);
    setEditing(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white">Portafolio Patrimonial</h2>
          <p className="text-slate-500 font-medium">Gestiona tus activos y monitorea su rendimiento.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black shadow-[0_0_20px_rgba(79,70,229,0.6)] hover:bg-indigo-700 transition-all">Nueva Inversión</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {investments.map(inv => {
          const totalValue = inv.quantity * inv.currentPrice;
          const costBasis = inv.quantity * inv.costBasis;
          const profit = totalValue - costBasis;
          const profitPct = costBasis !== 0 ? ((totalValue / costBasis) - 1) * 100 : 0;

          return (
            <div key={inv.id} className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between group transition-all hover:shadow-xl">
              <div className="flex justify-between items-start mb-6">
                <div className="bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-lg text-indigo-600 dark:text-indigo-400 font-black text-xs uppercase tracking-widest">{inv.ticker}</div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditing(inv); setShowModal(true); }} className="text-slate-300 hover:text-indigo-600 font-bold text-xs uppercase">Edit</button>
                  <button onClick={() => onUpdate(investments.filter(i => i.id !== inv.id))} className="text-slate-300 hover:text-rose-500 font-bold text-xs uppercase">Del</button>
                </div>
              </div>
              <div>
                <h4 className="text-xl font-black text-slate-900 dark:text-white mb-1">{inv.name}</h4>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">{inv.type}</p>
                <div className="space-y-2">
                  <div className="flex justify-between items-end">
                    <span className="text-3xl font-black text-slate-900 dark:text-white">${totalValue.toLocaleString()}</span>
                    <span className={`text-sm font-black flex items-center gap-1 ${profit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {profit >= 0 ? '▲' : '▼'} {Math.abs(profitPct).toFixed(2)}%
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50 dark:border-slate-800">
                    <div>
                      <p className="text-[10px] font-black text-slate-300 uppercase">Cantidad</p>
                      <p className="font-bold text-slate-700 dark:text-slate-300">{inv.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-slate-300 uppercase">Precio Act.</p>
                      <p className="font-bold text-slate-700 dark:text-slate-300">${inv.currentPrice.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 p-10 rounded-[48px] w-full max-w-md shadow-2xl space-y-6">
            <h3 className="text-2xl font-black">{editing ? 'Editar Inversión' : 'Nueva Inversión'}</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input name="ticker" defaultValue={editing?.ticker} placeholder="Ticker (AAPL, BTC)" required className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold uppercase" />
                <select name="type" defaultValue={editing?.type || 'Stock'} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold">
                  <option value="Stock">Acción</option>
                  <option value="Crypto">Cripto</option>
                  <option value="ETF">ETF</option>
                  <option value="Real Estate">Inmueble</option>
                </select>
              </div>
              <input name="name" defaultValue={editing?.name} placeholder="Nombre completo" required className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold" />
              <div className="grid grid-cols-2 gap-4">
                <input name="quantity" type="number" step="any" defaultValue={editing?.quantity} placeholder="Cantidad" required className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold" />
                <input name="costBasis" type="number" step="any" defaultValue={editing?.costBasis} placeholder="Costo Prom." required className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold" />
              </div>
              <input name="currentPrice" type="number" step="any" defaultValue={editing?.currentPrice} placeholder="Precio Actual" required className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold" />
            </div>
            <div className="flex gap-4">
              <button type="button" onClick={() => { setShowModal(false); setEditing(null); }} className="flex-1 font-black text-slate-400">Cancelar</button>
              <button type="submit" className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-[0_0_20px_rgba(79,70,229,0.5)] hover:bg-indigo-700 transition-all">Guardar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

const TransactionsPage = ({ transactions, accounts, onUpdate, isAiEnabled }: { transactions: Transaction[], accounts: Account[], onUpdate: (txs: Transaction[]) => void, isAiEnabled: boolean }) => {
  const [showScanner, setShowScanner] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newTx: Transaction = {
      id: editingTx?.id || Math.random().toString(36).substr(2, 9),
      date: formData.get('date') as string,
      description: formData.get('description') as string,
      amount: Number(formData.get('amount')),
      currency: 'USD',
      fromAccountId: formData.get('from') as string,
      toAccountId: formData.get('to') as string,
      category: formData.get('category') as string,
      status: 'posted'
    };
    
    if (editingTx) {
      onUpdate(transactions.map(t => t.id === editingTx.id ? newTx : t));
    } else {
      onUpdate([newTx, ...transactions]);
    }
    
    setEditingTx(null);
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    onUpdate(transactions.filter(t => t.id !== id));
    const next = new Set(selectedIds);
    next.delete(id);
    setSelectedIds(next);
  };

  const toggleAll = () => {
    if (transactions.length === 0) return;
    const allSelected = transactions.length > 0 && transactions.every(t => selectedIds.has(t.id));
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(transactions.map(t => t.id)));
    }
  };

  const toggleOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const openEdit = (t: Transaction) => {
    setEditingTx(t);
    setShowModal(true);
  };

  const allSelected = transactions.length > 0 && transactions.every(t => selectedIds.has(t.id));

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Ledger de Transacciones</h2>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowImport(true)} 
            className="bg-slate-900 dark:bg-slate-800 text-slate-100 dark:text-slate-200 px-6 py-2.5 rounded-xl font-black text-xs border border-slate-700 hover:bg-slate-800 transition-all shadow-[0_0_15px_rgba(15,23,42,0.4)] dark:shadow-[0_0_15px_rgba(255,255,255,0.1)]"
          >
            Importar Extracto
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900/40 rounded-[32px] border border-slate-100 dark:border-slate-800/60 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-slate-800/40">
              <th className="px-6 py-4 w-12 text-center">
                <input 
                  type="checkbox" 
                  checked={allSelected}
                  onChange={toggleAll}
                  className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 bg-transparent cursor-pointer" 
                />
              </th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Fecha</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Detalle</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Monto</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
            {transactions.map(t => (
              <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-indigo-900/10 transition-colors group">
                <td className="px-6 py-6 w-12 text-center">
                  <input 
                    type="checkbox" 
                    checked={selectedIds.has(t.id)}
                    onChange={() => toggleOne(t.id)}
                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 bg-transparent cursor-pointer" 
                  />
                </td>
                <td className="px-6 py-6 text-sm font-medium text-slate-500 dark:text-slate-400">{t.date}</td>
                <td className="px-6 py-6">
                  <p className="font-bold text-slate-800 dark:text-slate-100">{t.description}</p>
                  <p className="text-[10px] text-indigo-500 dark:text-indigo-400 font-black uppercase mt-0.5 tracking-wider">{t.category}</p>
                </td>
                <td className="px-6 py-6 font-bold text-rose-500 dark:text-rose-500">
                  -${t.amount.toLocaleString()}
                </td>
                <td className="px-6 py-6 text-right">
                  <div className="flex justify-end gap-4">
                    <button 
                      onClick={() => openEdit(t)}
                      className="text-[10px] font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-widest hover:underline"
                    >
                      Editar
                    </button>
                    <button 
                      onClick={() => handleDelete(t.id)} 
                      className="text-[10px] font-black text-rose-500 dark:text-rose-500 uppercase tracking-widest hover:underline"
                    >
                      Borrar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="fixed bottom-10 right-10 flex flex-col items-end gap-4 z-40">
        {isAiEnabled && (
          <button 
            onClick={() => setShowScanner(true)} 
            className="w-14 h-14 bg-rose-500 text-white rounded-full shadow-[0_0_20px_rgba(244,63,94,0.6)] flex items-center justify-center text-2xl hover:scale-110 transition-transform active:scale-95"
          >
            📸
          </button>
        )}
        <button 
          onClick={() => { setEditingTx(null); setShowModal(true); }} 
          className="w-16 h-16 bg-indigo-600 text-white rounded-full shadow-[0_0_25px_rgba(79,70,229,0.7)] flex items-center justify-center text-4xl hover:scale-110 transition-transform active:scale-95"
        >
          +
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <form key={editingTx?.id || 'new'} onSubmit={handleSave} className="bg-white dark:bg-slate-900 p-10 rounded-[48px] w-full max-w-md shadow-2xl space-y-6 animate-in zoom-in duration-300">
            <h3 className="text-2xl font-black">{editingTx ? 'Editar Movimiento' : 'Nuevo Movimiento'}</h3>
            <div className="space-y-4">
              <input name="date" type="date" defaultValue={editingTx?.date || new Date().toISOString().split('T')[0]} required className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold" />
              <input name="description" placeholder="Descripción" defaultValue={editingTx?.description || ''} required className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold" />
              <input name="amount" type="number" step="0.01" placeholder="Monto" defaultValue={editingTx?.amount || ''} required className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold" />
              <select name="category" defaultValue={editingTx?.category || ''} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-4">
                <select name="from" defaultValue={editingTx?.fromAccountId || ''} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold text-xs">
                  <option value="">Origen...</option>
                  {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
                <select name="to" defaultValue={editingTx?.toAccountId || ''} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold text-xs">
                  <option value="">Destino...</option>
                  {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-4">
              <button type="button" onClick={() => { setShowModal(false); setEditingTx(null); }} className="flex-1 font-black text-slate-400">Cancelar</button>
              <button type="submit" className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-[0_0_20px_rgba(79,70,229,0.5)]">
                {editingTx ? 'Actualizar' : 'Registrar'}
              </button>
            </div>
          </form>
        </div>
      )}
      {showScanner && <ReceiptScanner onComplete={(tx) => { onUpdate([tx, ...transactions]); setShowScanner(false); }} onCancel={() => setShowScanner(false)} />}
      {showImport && <ImportWizard onComplete={(imported) => { onUpdate([...imported, ...transactions]); setShowImport(false); }} onCancel={() => setShowImport(false)} />}
    </div>
  );
};

const BudgetPage = ({ isAiEnabled }: { isAiEnabled: boolean }) => {
  const [budgets, setBudgets] = useState(() => {
    const saved = localStorage.getItem('fimobu_budgets');
    return saved ? JSON.parse(saved) : CATEGORIES.reduce((acc, cat) => ({ ...acc, [cat]: 500 }), {});
  });

  useEffect(() => {
    localStorage.setItem('fimobu_budgets', JSON.stringify(budgets));
  }, [budgets]);

  const handleUpdate = (cat: string, val: number) => setBudgets({ ...budgets, [cat]: val });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white">GPS Financiero</h2>
          <p className="text-slate-500 font-medium">Establece tus límites mensuales por categoría.</p>
        </div>
        <button disabled={!isAiEnabled} className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-black shadow-[0_0_20px_rgba(79,70,229,0.5)] disabled:opacity-50 disabled:shadow-none flex items-center gap-2 transition-all">✨ Optimizar con AI</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
        {CATEGORIES.filter(c => c !== 'Ingresos').map(cat => (
          <div key={cat} className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <h4 className="font-black text-slate-800 dark:text-slate-200">{cat}</h4>
              <span className="text-2xl font-black text-indigo-600">${budgets[cat]}</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="5000" 
              step="50" 
              value={budgets[cat]} 
              onChange={e => handleUpdate(cat, Number(e.target.value))}
              className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-[10px] font-black text-slate-300 uppercase tracking-widest">
              <span>$0</span>
              <span>Límite sugerido: $1,200</span>
              <span>$5,000</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AlertsPage = () => {
  const [alerts, setAlerts] = useState<FinancialAlert[]>(MOCK_ALERTS as FinancialAlert[]);
  const [showModal, setShowModal] = useState(false);

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newAlert: FinancialAlert = {
      id: Math.random().toString(36).substr(2, 9),
      type: formData.get('type') as any,
      threshold: Number(formData.get('threshold')),
      frequency: formData.get('frequency') as any,
      active: true,
      targetId: formData.get('target') as string
    };
    setAlerts([newAlert, ...alerts]);
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-black text-slate-900 dark:text-white">Centinelas</h2>
        <button onClick={() => setShowModal(true)} className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black shadow-[0_0_20px_rgba(79,70,229,0.5)] transition-all">+ Nueva Alerta</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {alerts.map(a => (
          <div key={a.id} className={`p-8 rounded-[40px] border transition-all ${a.active ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 shadow-sm' : 'bg-slate-50 opacity-50 border-transparent'}`}>
            <div className="flex justify-between items-start mb-6">
              <span className="text-2xl">{a.type === 'budget_exceeded' ? '📅' : '📈'}</span>
              <button onClick={() => setAlerts(alerts.map(al => al.id === a.id ? {...al, active: !al.active} : al))} className="text-[10px] font-black uppercase text-slate-400 hover:text-indigo-600">{a.active ? 'Pausar' : 'Activar'}</button>
            </div>
            <h4 className="font-black text-slate-900 dark:text-white mb-2">{a.type.replace(/_/g, ' ').toUpperCase()}</h4>
            <p className="text-sm font-bold text-slate-500 mb-6">Umbral: <span className="text-indigo-600">${a.threshold}</span></p>
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              {a.frequency}
            </div>
          </div>
        ))}
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white dark:bg-slate-900 p-10 rounded-[48px] w-full max-w-md shadow-2xl space-y-6">
            <h3 className="text-2xl font-black">Configurar Centinela</h3>
            <div className="space-y-4">
              <select name="type" className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold">
                <option value="budget_exceeded">Exceso de Presupuesto</option>
                <option value="price_above">Precio por Encima de...</option>
                <option value="large_expense">Gasto Inusualmente Grande</option>
              </select>
              <input name="target" placeholder="Objetivo (ej. Alimentación o BTC)" required className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold" />
              <input name="threshold" type="number" placeholder="Monto Umbral" required className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold" />
              <select name="frequency" className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold">
                <option value="realtime">Tiempo Real</option>
                <option value="daily">Diario</option>
                <option value="weekly">Semanal</option>
              </select>
            </div>
            <div className="flex gap-4">
              <button type="button" onClick={() => setShowModal(false)} className="flex-1 font-black text-slate-400">Cancelar</button>
              <button type="submit" className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-[0_0_20px_rgba(79,70,229,0.5)] transition-all">Crear</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

const AIPage = () => {
  const [messages, setMessages] = useState<{role: 'user' | 'ai', text: string}[]>([
    {role: 'ai', text: 'Hola, soy Fimobu ✨. ¿En qué puedo ayudarte hoy con tus finanzas?'}
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, {role: 'user', text: userMsg}]);
    setLoading(true);
    const insight = await getFinancialInsight(userMsg, "Contexto resumido de activos y deudas");
    setMessages(prev => [...prev, {role: 'ai', text: insight}]);
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto h-[80vh] flex flex-col">
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-6 rounded-[32px] font-medium leading-relaxed shadow-sm ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-800 rounded-tl-none'}`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && <div className="flex justify-start"><div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full animate-pulse text-xs font-black uppercase text-slate-400">Fimobu está pensando...</div></div>}
      </div>
      <div className="p-6 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 rounded-t-[40px] shadow-2xl">
        <div className="flex gap-4 bg-slate-50 dark:bg-slate-800 p-2 rounded-3xl">
          <input 
            value={input} 
            onChange={e => setInput(e.target.value)} 
            onKeyPress={e => e.key === 'Enter' && handleSend()}
            placeholder="¿Cómo puedo ahorrar más este mes?" 
            className="flex-1 bg-transparent p-4 outline-none font-bold text-slate-700 dark:text-white"
          />
          <button onClick={handleSend} className="bg-indigo-600 text-white px-8 rounded-2xl font-black shadow-[0_0_15px_rgba(79,70,229,0.4)] hover:scale-105 transition-all active:scale-95">Preguntar</button>
        </div>
      </div>
    </div>
  );
};

const AiLockedPage = () => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
    <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-3xl flex items-center justify-center text-4xl mb-6">🔒</div>
    <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4">Fimobu AI está Bloqueado</h2>
    <p className="text-slate-500 max-w-md mb-8">Libera el poder del análisis financiero inteligente actualizando a una cuenta con capacidades de IA.</p>
    <Link to="/profile" className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:bg-indigo-700 transition-all">Ver Planes</Link>
  </div>
);

// Fix: Redesigned ProfilePage to match reference screenshot
const ProfilePage = ({ user, onUpgrade, onExtend }: { user: UserAuth, onUpgrade: () => void, onExtend: () => void }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'plan' | 'security'>('info');

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Header Profile Card */}
      <div className="bg-[#0f172a] dark:bg-slate-900/40 p-10 rounded-[48px] border border-slate-800/60 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="w-28 h-28 bg-indigo-600 rounded-[32px] flex items-center justify-center text-4xl font-black text-white shadow-xl shadow-indigo-900/20">
            {user.name.substring(0, 2).toUpperCase()}
          </div>
          <div className="text-center md:text-left">
            <h2 className="text-3xl font-black text-white tracking-tight mb-1">{user.name}</h2>
            <p className="text-slate-500 font-medium mb-4">{user.email}</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              <span className="px-4 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[10px] font-black uppercase tracking-widest">
                PLAN {user.plan.toUpperCase()}
              </span>
              <span className="px-4 py-1.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full text-[10px] font-black uppercase tracking-widest">
                ID: {user.id.substring(0, 8).toUpperCase()}
              </span>
            </div>
          </div>
        </div>
        <button className="p-4 bg-slate-800/40 rounded-2xl border border-slate-700/50 text-slate-400 hover:text-white transition-colors">
          <span className="text-xl">⚙️</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-[#0f172a] dark:bg-slate-900/40 p-2 rounded-[32px] border border-slate-800/60 flex flex-col sm:flex-row gap-2">
        <button 
          onClick={() => setActiveTab('info')}
          className={`flex-1 py-4 px-6 rounded-[24px] font-black text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${activeTab === 'info' ? 'bg-slate-800/60 text-white shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <span>👤</span> Información
        </button>
        <button 
          onClick={() => setActiveTab('plan')}
          className={`flex-1 py-4 px-6 rounded-[24px] font-black text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${activeTab === 'plan' ? 'bg-slate-800/60 text-white shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <span>💳</span> Plan y Pagos
        </button>
        <button 
          onClick={() => setActiveTab('security')}
          className={`flex-1 py-4 px-6 rounded-[24px] font-black text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${activeTab === 'security' ? 'bg-slate-800/60 text-white shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <span>🔒</span> Seguridad
        </button>
      </div>

      {/* Main Content Areas */}
      {activeTab === 'info' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-bottom duration-500">
          {/* Datos Personales */}
          <div className="bg-[#0f172a] dark:bg-slate-900/40 p-10 rounded-[48px] border border-slate-800/60 shadow-2xl space-y-8">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">DATOS PERSONALES</h3>
            
            <div className="space-y-6">
              <div className="border-b border-slate-800/50 pb-4">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">NOMBRE COMPLETO</p>
                <p className="text-xl font-bold text-white tracking-tight">{user.name}</p>
              </div>
              
              <div className="border-b border-slate-800/50 pb-4">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">CORREO ELECTRÓNICO</p>
                <p className="text-xl font-bold text-white tracking-tight">{user.email}</p>
              </div>

              <div className="border-b border-slate-800/50 pb-4">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">PAÍS</p>
                <p className="text-xl font-bold text-white tracking-tight">Estados Unidos</p>
              </div>

              <div className="border-b border-slate-800/50 pb-4">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">TELÉFONO</p>
                <p className="text-xl font-bold text-white tracking-tight">+1 (555) 000-0000</p>
              </div>
            </div>

            <button className="w-full bg-[#1e293b] text-white py-5 rounded-[24px] font-black text-sm uppercase tracking-widest hover:bg-[#2e3b4f] transition-all active:scale-95 shadow-[0_0_20px_rgba(30,41,59,0.5)]">
              Editar Perfil
            </button>
          </div>

          {/* Preferencias */}
          <div className="bg-[#0f172a] dark:bg-slate-900/40 p-10 rounded-[48px] border border-slate-800/60 shadow-2xl space-y-8">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">PREFERENCIAS</h3>
            
            <div className="space-y-6">
              <div className="border-b border-slate-800/50 pb-4">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">MONEDA BASE</p>
                <p className="text-xl font-bold text-white tracking-tight">USD ($)</p>
              </div>
              
              <div className="border-b border-slate-800/50 pb-4">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">IDIOMA</p>
                <p className="text-xl font-bold text-white tracking-tight">Español</p>
              </div>

              <div className="border-b border-slate-800/50 pb-4">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">NOTIFICACIONES</p>
                <p className="text-xl font-bold text-white tracking-tight">Email y Push</p>
              </div>

              <div className="border-b border-slate-800/50 pb-4">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">FORMATO DE FECHA</p>
                <p className="text-xl font-bold text-white tracking-tight">DD/MM/YYYY</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'plan' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-bottom duration-500">
          <div className="bg-[#0f172a] dark:bg-slate-900/40 p-10 rounded-[48px] border border-slate-800/60 shadow-2xl flex flex-col justify-between">
            <div>
              <h4 className="text-2xl font-black text-white mb-2">Fimobu Premium</h4>
              <p className="text-slate-500 mb-8">Análisis avanzado con IA, escaneo ilimitado y reportes predictivos.</p>
            </div>
            <button 
              onClick={onUpgrade}
              disabled={user.plan === 'premium'}
              className={`w-full py-5 rounded-[24px] font-black text-sm uppercase tracking-widest transition-all ${user.plan === 'premium' ? 'bg-slate-800/40 text-slate-500' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-[0_0_20px_rgba(79,70,229,0.5)]'}`}
            >
              {user.plan === 'premium' ? 'Plan Actual' : 'Subir a Premium'}
            </button>
          </div>
          <div className="bg-[#0f172a] dark:bg-slate-900/40 p-10 rounded-[48px] border border-slate-800/60 shadow-2xl flex flex-col justify-between">
            <div>
              <h4 className="text-2xl font-black text-white mb-2">Fimobu Básico</h4>
              <p className="text-slate-500 mb-8">Gestión de cuentas y transacciones básica sin IA.</p>
            </div>
            <button 
              onClick={onExtend}
              disabled={user.plan === 'extended_basic' || user.plan === 'premium'}
              className={`w-full py-5 rounded-[24px] font-black text-sm uppercase tracking-widest transition-all ${user.plan === 'extended_basic' || user.plan === 'premium' ? 'bg-slate-800/40 text-slate-500' : 'bg-slate-800 text-white hover:bg-slate-700 shadow-[0_0_20px_rgba(30,41,59,0.4)]'}`}
            >
              {user.plan === 'extended_basic' ? 'Plan Actual' : 'Elegir Básico'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="bg-[#0f172a] dark:bg-slate-900/40 p-10 rounded-[48px] border border-slate-800/60 shadow-2xl animate-in slide-in-from-bottom duration-500">
          <h3 className="text-xl font-black text-white mb-8">Seguridad de la Cuenta</h3>
          <div className="space-y-6">
            <button className="w-full text-left p-6 bg-slate-800/40 rounded-3xl border border-slate-700/50 flex justify-between items-center group">
              <div>
                <p className="font-bold text-white">Cambiar Contraseña</p>
                <p className="text-sm text-slate-500">Última actualización hace 3 meses</p>
              </div>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </button>
            <button className="w-full text-left p-6 bg-slate-800/40 rounded-3xl border border-slate-700/50 flex justify-between items-center group">
              <div>
                <p className="font-bold text-white">Autenticación de 2 Factores</p>
                <p className="text-sm text-rose-500">Desactivado</p>
              </div>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// --- COMPONENTE APP RAIZ ---

const App = () => {
  const [user, setUser] = useState<UserAuth | null>(() => {
    const saved = localStorage.getItem('fimobu_user_session');
    return saved ? JSON.parse(saved) : null;
  });

  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('fimobu_accounts_data');
    return saved ? JSON.parse(saved) : INITIAL_ACCOUNTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('fimobu_transactions_data');
    return saved ? JSON.parse(saved) : MOCK_TRANSACTIONS;
  });

  const [investments, setInvestments] = useState<InvestmentAsset[]>(() => {
    const saved = localStorage.getItem('fimobu_investments_data');
    return saved ? JSON.parse(saved) : MOCK_INVESTMENTS;
  });

  useEffect(() => {
    if (user) localStorage.setItem('fimobu_user_session', JSON.stringify(user));
    localStorage.setItem('fimobu_accounts_data', JSON.stringify(accounts));
    localStorage.setItem('fimobu_transactions_data', JSON.stringify(transactions));
    localStorage.setItem('fimobu_investments_data', JSON.stringify(investments));
  }, [user, accounts, transactions, investments]);

  const subscription = useMemo(() => {
    if (!user) return null;
    const joined = new Date(user.joinedDate);
    const today = new Date();
    const daysPassed = getDaysBetween(joined, today);
    let isExpired = false;
    let daysLeft = 0;
    let canAi = true;
    if (user.plan === 'premium') daysLeft = 999;
    else if (user.plan === 'trial') {
      daysLeft = 30 - daysPassed;
      if (daysLeft <= 0) isExpired = true;
    } else if (user.plan === 'extended_basic') {
      daysLeft = 60 - daysPassed;
      if (daysLeft <= 0) isExpired = true;
      canAi = false;
    }
    return { isExpired, daysLeft, canAi };
  }, [user]);

  if (!user) return <AuthPage onLogin={setUser} />;

  if (subscription?.isExpired) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-white text-center">
        <div className="max-w-md space-y-8 animate-in zoom-in duration-500">
          <div className="text-6xl">⌛</div>
          <h1 className="text-4xl font-black">Periodo Terminado</h1>
          <p className="text-slate-400">Tu tiempo de prueba ha terminado. Actualiza para recuperar el control de tus finanzas.</p>
          <div className="space-y-4">
            <button onClick={() => setUser({...user, plan: 'premium'})} className="w-full bg-indigo-600 py-5 rounded-2xl font-black text-xl shadow-[0_0_20px_rgba(79,70,229,0.5)] transition-all">Premium ($9.99/mes)</button>
            {user.plan === 'trial' && <button onClick={() => setUser({...user, plan: 'extended_basic'})} className="w-full bg-slate-800 py-5 rounded-2xl font-black shadow-[0_0_20px_rgba(30,41,59,0.4)] transition-all">Continuar Modo Básico (Sin AI)</button>}
            <button onClick={() => { localStorage.removeItem('fimobu_user_session'); setUser(null); }} className="text-slate-500 font-bold underline">Cerrar Sesión</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Layout user={user} onLogout={() => { localStorage.removeItem('fimobu_user_session'); setUser(null); }} daysLeft={subscription?.daysLeft || 0} plan={user.plan}>
        <Routes>
          <Route path="/" element={<Dashboard accounts={accounts} transactions={transactions} isAiEnabled={subscription?.canAi || false} />} />
          <Route path="/accounts" element={<AccountsPage accounts={accounts} onUpdate={setAccounts} />} />
          <Route path="/transactions" element={<TransactionsPage transactions={transactions} accounts={accounts} onUpdate={setTransactions} isAiEnabled={subscription?.canAi || false} />} />
          <Route path="/investments" element={<InvestmentsPage investments={investments} onUpdate={setInvestments} />} />
          <Route path="/budget" element={<BudgetPage isAiEnabled={subscription?.canAi || false} />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/ai" element={subscription?.canAi ? <AIPage /> : <AiLockedPage />} />
          <Route path="/profile" element={<ProfilePage user={user} onUpgrade={() => setUser({...user, plan: 'premium'})} onExtend={() => setUser({...user, plan: 'extended_basic'})} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;