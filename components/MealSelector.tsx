import React from 'react';

interface MenuData {
  lunch_veg: string;
  lunch_nonveg: string;
  dinner_veg: string;
  dinner_nonveg: string;
  price: number;
}

interface MealSelectorProps {
  menu: MenuData;
  selectedMeal: 'lunch' | 'dinner';
  selectedChoice: 'veg' | 'nonveg';
  onSelectMeal: (meal: 'lunch' | 'dinner') => void;
  onSelectChoice: (choice: 'veg' | 'nonveg') => void;
}

export default function MealSelector({
  menu,
  selectedMeal,
  selectedChoice,
  onSelectMeal,
  onSelectChoice,
}: MealSelectorProps) {
  const lunchVeg = menu.lunch_veg || 'Not served today';
  const lunchNonVeg = menu.lunch_nonveg || 'Not served today';
  const dinnerVeg = menu.dinner_veg || 'Not served today';
  const dinnerNonVeg = menu.dinner_nonveg || 'Not served today';

  return (
    <div className="space-y-6">

      {/* ── STEP 1: Full Today's Menu Overview ── */}
      <div>
        <h3 className="text-slate-500 text-[11px] font-bold uppercase tracking-widest mb-3">
          📋 Today's Full Menu
        </h3>

        <div className="grid grid-cols-1 gap-3">
          {/* Lunch Card */}
          <div
            onClick={() => onSelectMeal('lunch')}
            className={`rounded-2xl border-2 cursor-pointer transition-all duration-200 overflow-hidden ${
              selectedMeal === 'lunch'
                ? 'border-rose-500 shadow-md shadow-rose-100'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            {/* Card Header */}
            <div className={`flex items-center justify-between px-4 py-2.5 ${
              selectedMeal === 'lunch' ? 'bg-rose-500' : 'bg-slate-100'
            }`}>
              <div className="flex items-center gap-2">
                <span className="text-lg">☀️</span>
                <span className={`font-bold text-sm tracking-wide ${
                  selectedMeal === 'lunch' ? 'text-white' : 'text-slate-600'
                }`}>LUNCH</span>
              </div>
              {selectedMeal === 'lunch' && (
                <span className="text-white text-[10px] font-bold bg-rose-400 px-2 py-0.5 rounded-full">
                  SELECTED
                </span>
              )}
            </div>

            {/* Card Body */}
            <div className="bg-white divide-y divide-slate-100">
              {/* Veg Row */}
              <div className="flex items-start gap-3 px-4 py-3">
                <span className="mt-0.5 shrink-0 inline-flex items-center px-2 py-0.5 rounded-md bg-green-50 border border-green-200 text-green-700 text-[10px] font-extrabold">
                  VEG
                </span>
                <p className="text-slate-700 text-sm leading-relaxed font-medium">
                  {lunchVeg}
                </p>
              </div>
              {/* Non-Veg Row */}
              <div className="flex items-start gap-3 px-4 py-3">
                <span className="mt-0.5 shrink-0 inline-flex items-center px-1.5 py-0.5 rounded-md bg-red-50 border border-red-200 text-red-700 text-[10px] font-extrabold">
                  N-VEG
                </span>
                <p className="text-slate-700 text-sm leading-relaxed font-medium">
                  {lunchNonVeg}
                </p>
              </div>
            </div>
          </div>

          {/* Dinner Card */}
          <div
            onClick={() => onSelectMeal('dinner')}
            className={`rounded-2xl border-2 cursor-pointer transition-all duration-200 overflow-hidden ${
              selectedMeal === 'dinner'
                ? 'border-indigo-500 shadow-md shadow-indigo-100'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            {/* Card Header */}
            <div className={`flex items-center justify-between px-4 py-2.5 ${
              selectedMeal === 'dinner' ? 'bg-indigo-500' : 'bg-slate-100'
            }`}>
              <div className="flex items-center gap-2">
                <span className="text-lg">🌙</span>
                <span className={`font-bold text-sm tracking-wide ${
                  selectedMeal === 'dinner' ? 'text-white' : 'text-slate-600'
                }`}>DINNER</span>
              </div>
              {selectedMeal === 'dinner' && (
                <span className="text-white text-[10px] font-bold bg-indigo-400 px-2 py-0.5 rounded-full">
                  SELECTED
                </span>
              )}
            </div>

            {/* Card Body */}
            <div className="bg-white divide-y divide-slate-100">
              {/* Veg Row */}
              <div className="flex items-start gap-3 px-4 py-3">
                <span className="mt-0.5 shrink-0 inline-flex items-center px-2 py-0.5 rounded-md bg-green-50 border border-green-200 text-green-700 text-[10px] font-extrabold">
                  VEG
                </span>
                <p className="text-slate-700 text-sm leading-relaxed font-medium">
                  {dinnerVeg}
                </p>
              </div>
              {/* Non-Veg Row */}
              <div className="flex items-start gap-3 px-4 py-3">
                <span className="mt-0.5 shrink-0 inline-flex items-center px-1.5 py-0.5 rounded-md bg-red-50 border border-red-200 text-red-700 text-[10px] font-extrabold">
                  N-VEG
                </span>
                <p className="text-slate-700 text-sm leading-relaxed font-medium">
                  {dinnerNonVeg}
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 text-center mt-2.5 font-medium">
          👆 Tap a meal card above to select it
        </p>
      </div>

      {/* ── STEP 2: Veg / Non-Veg preference ── */}
      <div>
        <h3 className="text-slate-500 text-[11px] font-bold uppercase tracking-widest mb-3">
          🥗 Your Food Preference
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {/* Veg Button */}
          <button
            type="button"
            onClick={() => onSelectChoice('veg')}
            className={`py-4 rounded-2xl font-bold text-sm transition-all duration-200 border-2 flex flex-col items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
              selectedChoice === 'veg'
                ? 'bg-green-50 border-green-500 text-green-700 shadow-sm'
                : 'bg-white border-slate-200 text-slate-500 hover:border-green-300'
            }`}
          >
            <span className="text-2xl">🟢</span>
            <span>Veg</span>
          </button>

          {/* Non-Veg Button */}
          <button
            type="button"
            onClick={() => onSelectChoice('nonveg')}
            className={`py-4 rounded-2xl font-bold text-sm transition-all duration-200 border-2 flex flex-col items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
              selectedChoice === 'nonveg'
                ? 'bg-red-50 border-red-500 text-red-700 shadow-sm'
                : 'bg-white border-slate-200 text-slate-500 hover:border-red-300'
            }`}
          >
            <span className="text-2xl">🔴</span>
            <span>Non-Veg</span>
          </button>
        </div>
      </div>

      {/* ── Summary chip of current selection ── */}
      <div className={`rounded-xl px-4 py-3 flex items-center justify-between ${
        selectedMeal === 'lunch'
          ? 'bg-rose-50 border border-rose-100'
          : 'bg-indigo-50 border border-indigo-100'
      }`}>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-bold text-slate-700">Your Order:</span>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
            selectedMeal === 'lunch'
              ? 'bg-rose-500 text-white'
              : 'bg-indigo-500 text-white'
          }`}>
            {selectedMeal === 'lunch' ? '☀️ Lunch' : '🌙 Dinner'}
          </span>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
            selectedChoice === 'veg'
              ? 'bg-green-500 text-white'
              : 'bg-red-500 text-white'
          }`}>
            {selectedChoice === 'veg' ? '🟢 Veg' : '🔴 Non-Veg'}
          </span>
        </div>
        <span className="text-slate-700 font-extrabold text-sm ml-2 shrink-0">
          ₹{menu.price}
        </span>
      </div>

    </div>
  );
}
