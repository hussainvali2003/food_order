import React from 'react';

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
  const veg = orders.filter((o) => o.choice === 'veg').length;
  const nonVeg = orders.filter((o) => o.choice === 'nonveg').length;
  const lunch = orders.filter((o) => o.meal === 'lunch').length;
  const dinner = orders.filter((o) => o.meal === 'dinner').length;

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {/* Total Orders Card */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center">
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total</h4>
        <p className="text-3xl font-extrabold text-slate-800 mt-1">{total}</p>
      </div>

      {/* Veg Orders Card */}
      <div className="bg-green-50 border border-green-150 rounded-2xl p-4 text-center">
        <h4 className="text-xs font-bold text-green-700 uppercase tracking-wider">Veg</h4>
        <p className="text-3xl font-extrabold text-green-800 mt-1">{veg}</p>
      </div>

      {/* Non-Veg Orders Card */}
      <div className="bg-red-50 border border-red-150 rounded-2xl p-4 text-center">
        <h4 className="text-xs font-bold text-red-700 uppercase tracking-wider">Non-Veg</h4>
        <p className="text-3xl font-extrabold text-red-800 mt-1">{nonVeg}</p>
      </div>

      {/* Lunch Orders Card */}
      <div className="bg-amber-50 border border-amber-150 rounded-2xl p-4 text-center">
        <h4 className="text-xs font-bold text-amber-700 uppercase tracking-wider">Lunch</h4>
        <p className="text-3xl font-extrabold text-amber-800 mt-1">{lunch}</p>
      </div>

      {/* Dinner Orders Card */}
      <div className="bg-indigo-50 border border-indigo-150 rounded-2xl p-4 text-center">
        <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider">Dinner</h4>
        <p className="text-3xl font-extrabold text-indigo-800 mt-1">{dinner}</p>
      </div>
    </div>
  );
}
