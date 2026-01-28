import React from 'react';
import { MiniProgressCircle } from './Charts';

export const ResumenGeneral: React.FC<{ data: any }> = ({ data }) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-[24px] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between h-full transition-colors">
    <div>
      <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4">Resumen</h3>
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-slate-600 dark:text-slate-400">Balance:</span>
          <span className="text-lg font-bold text-emerald-600">${data.netWorth.toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-slate-600 dark:text-slate-400">Tarjetas de crédito:</span>
          <span className="text-lg font-bold text-rose-500">-${(data.monthlyExpenses * 0.3).toLocaleString()}</span>
        </div>
      </div>
    </div>
    <div className="mt-6 pt-4 border-t border-slate-50 dark:border-slate-800 flex justify-between items-center">
      <span className="text-sm font-bold text-slate-900 dark:text-white">Total:</span>
      <span className="text-xl font-black text-emerald-600">${(data.netWorth - data.monthlyExpenses * 0.3).toLocaleString()}</span>
    </div>
  </div>
);

interface MesActualCardProps {
  title: string;
  income: number;
  expense: number;
}

export const MesActualCard: React.FC<MesActualCardProps> = ({ title, income, expense }) => {
  const ratio = income === 0 ? 0 : (expense / income) * 100;
  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-[24px] shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-between h-full transition-colors">
      <div className="flex-1">
        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4">{title}</h3>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <span className="text-emerald-500 text-xs">▲</span>
            <span className="text-lg font-bold text-emerald-600">${income.toLocaleString()}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-rose-500 text-xs">▼</span>
            <span className="text-lg font-bold text-rose-500">-${expense.toLocaleString()}</span>
          </div>
        </div>
        <div className="mt-4 pt-2 border-t border-slate-50 dark:border-slate-800">
          <span className="text-sm font-bold text-slate-900 dark:text-white">${(income - expense).toLocaleString()}</span>
        </div>
      </div>
      <div className="relative flex items-center justify-center">
        <MiniProgressCircle percent={ratio} color="#10b981" />
        <span className="absolute text-[10px] font-bold text-slate-500 dark:text-slate-400">{ratio.toFixed(1)}%</span>
      </div>
    </div>
  );
};