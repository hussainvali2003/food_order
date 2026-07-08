import React from 'react';
import { ClipboardList, Sun, Moon } from 'lucide-react';

interface Order {
  id: string;
  meal: string;
  choice: string;
  verified: boolean;
}

interface CountsSummaryProps {
  orders: Order[];
}

export default function CountsSummary({ orders }: CountsSummaryProps) {
  const total = orders.length;
  const totalVeg = orders.filter((o) => o.choice === 'veg').length;
  const totalNonVeg = orders.filter((o) => o.choice === 'nonveg').length;

  const lunchOrders = orders.filter((o) => o.meal === 'lunch');
  const lunchTotal = lunchOrders.length;
  const lunchVeg = lunchOrders.filter((o) => o.choice === 'veg').length;
  const lunchNonVeg = lunchOrders.filter((o) => o.choice === 'nonveg').length;

  const dinnerOrders = orders.filter((o) => o.meal === 'dinner');
  const dinnerTotal = dinnerOrders.length;
  const dinnerVeg = dinnerOrders.filter((o) => o.choice === 'veg').length;
  const dinnerNonVeg = dinnerOrders.filter((o) => o.choice === 'nonveg').length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Total Orders Card */}
      <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-5 shadow-sm transition-all duration-350 hover:shadow-md">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-[11px] font-extrabold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
            <ClipboardList className="w-3.5 h-3.5 text-slate-500" />
            Total Day Orders
          </h4>
        </div>
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-4xl font-black text-slate-800 tracking-tight">{total}</span>
          <span className="text-xs font-semibold text-slate-400">total meals</span>
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-slate-200/60 pt-3">
          <div className="bg-white border border-slate-100 rounded-2xl p-2.5 text-center shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-0.5">Veg</span>
            <span className="text-base font-extrabold text-green-700">{totalVeg}</span>
          </div>
          <div className="bg-white border border-slate-100 rounded-2xl p-2.5 text-center shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-0.5">Non-Veg</span>
            <span className="text-base font-extrabold text-red-600">{totalNonVeg}</span>
          </div>
        </div>
      </div>

      {/* Lunch Orders Card */}
      <div className="bg-amber-50/40 border border-amber-100 rounded-3xl p-5 shadow-sm transition-all duration-350 hover:shadow-md">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-[11px] font-extrabold text-amber-700 uppercase tracking-widest flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            Lunch Orders
          </h4>
          <span className="px-2 py-0.5 bg-amber-100/60 text-amber-800 rounded-full text-[9px] font-black uppercase tracking-wider">
            ☀️ Noon
          </span>
        </div>
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-4xl font-black text-amber-900 tracking-tight">{lunchTotal}</span>
          <span className="text-xs font-semibold text-amber-600/80">meals</span>
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-amber-200/30 pt-3">
          <div className="bg-white/90 border border-amber-100 rounded-2xl p-2.5 text-center shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-0.5">Veg</span>
            <span className="text-base font-extrabold text-green-700">{lunchVeg}</span>
          </div>
          <div className="bg-white/90 border border-amber-100 rounded-2xl p-2.5 text-center shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-0.5">Non-Veg</span>
            <span className="text-base font-extrabold text-red-600">{lunchNonVeg}</span>
          </div>
        </div>
      </div>

      {/* Dinner Orders Card */}
      <div className="bg-indigo-50/40 border border-indigo-100 rounded-3xl p-5 shadow-sm transition-all duration-350 hover:shadow-md">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-[11px] font-extrabold text-indigo-700 uppercase tracking-widest flex items-center gap-1.5">
            <Moon className="w-3.5 h-3.5 text-indigo-500 fill-indigo-500" />
            Dinner Orders
          </h4>
          <span className="px-2 py-0.5 bg-indigo-100/60 text-indigo-800 rounded-full text-[9px] font-black uppercase tracking-wider">
            🌙 Night
          </span>
        </div>
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-4xl font-black text-indigo-900 tracking-tight">{dinnerTotal}</span>
          <span className="text-xs font-semibold text-indigo-600/80">meals</span>
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-indigo-200/30 pt-3">
          <div className="bg-white/90 border border-indigo-100 rounded-2xl p-2.5 text-center shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-0.5">Veg</span>
            <span className="text-base font-extrabold text-green-700">{dinnerVeg}</span>
          </div>
          <div className="bg-white/90 border border-indigo-100 rounded-2xl p-2.5 text-center shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-0.5">Non-Veg</span>
            <span className="text-base font-extrabold text-red-600">{dinnerNonVeg}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
