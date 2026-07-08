import React from 'react';

interface MenuData {
  lunch_veg: string;
  lunch_nonveg: string;
  dinner_veg: string;
  dinner_nonveg: string;
  price: number;
  lunch_cutoff?: string;
  dinner_cutoff?: string;
}

interface MealSelectorProps {
  menu: MenuData;
  selectedMeal: 'lunch' | 'dinner';
  selectedChoice: 'veg' | 'nonveg';
  onSelectMeal: (meal: 'lunch' | 'dinner') => void;
  onSelectChoice: (choice: 'veg' | 'nonveg') => void;
  dateStr: string;
}

export default function MealSelector({
  menu,
  selectedMeal,
  selectedChoice,
  onSelectMeal,
  onSelectChoice,
  dateStr,
}: MealSelectorProps) {
  const lunchVeg = menu.lunch_veg || 'Not served today';
  const lunchNonVeg = menu.lunch_nonveg || 'Not served today';
  const dinnerVeg = menu.dinner_veg || 'Not served today';
  const dinnerNonVeg = menu.dinner_nonveg || 'Not served today';

  const lunchCutoff = menu.lunch_cutoff || '11:00';
  const dinnerCutoff = menu.dinner_cutoff || '18:00';

  const formatTime12h = (timeStr: string) => {
    if (!timeStr) return '';
    const [hoursStr, minutesStr] = timeStr.split(':');
    const hours = parseInt(hoursStr, 10);
    const minutes = parseInt(minutesStr, 10);
    if (isNaN(hours) || isNaN(minutes)) return timeStr;
    
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 === 0 ? 12 : hours % 12;
    const displayMinutes = String(minutes).padStart(2, '0');
    
    return `${displayHours}:${displayMinutes} ${ampm}`;
  };

  const checkIfCutoffPassed = (cutoffTime: string) => {
    if (!cutoffTime) return false;
    
    const now = new Date();
    const tzoffset = now.getTimezoneOffset() * 60000;
    const currentLocalDateStr = new Date(Date.now() - tzoffset).toISOString().slice(0, 10);
    
    if (dateStr < currentLocalDateStr) return true;
    if (dateStr > currentLocalDateStr) return false;
    
    const currentLocalTimeStr = now.toTimeString().slice(0, 5); // HH:MM
    return currentLocalTimeStr > cutoffTime;
  };

  const isLunchClosed = checkIfCutoffPassed(lunchCutoff);
  const isDinnerClosed = checkIfCutoffPassed(dinnerCutoff);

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
            onClick={() => !isLunchClosed && onSelectMeal('lunch')}
            className={`rounded-2xl border-2 transition-all duration-200 overflow-hidden ${
              isLunchClosed
                ? 'border-slate-200 opacity-60 cursor-not-allowed'
                : selectedMeal === 'lunch'
                ? 'border-rose-500 shadow-md shadow-rose-100 cursor-pointer'
                : 'border-slate-200 hover:border-slate-350 cursor-pointer'
            }`}
          >
            {/* Card Header */}
            <div className={`flex items-center justify-between px-4 py-2.5 ${
              isLunchClosed ? 'bg-slate-400' : selectedMeal === 'lunch' ? 'bg-rose-500' : 'bg-slate-100'
            }`}>
              <div className="flex items-center gap-2">
                <span className="text-lg">☀️</span>
                <span className={`font-bold text-sm tracking-wide ${
                  isLunchClosed || selectedMeal === 'lunch' ? 'text-white' : 'text-slate-600'
                }`}>LUNCH</span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                isLunchClosed 
                  ? 'bg-slate-500 text-white' 
                  : selectedMeal === 'lunch' 
                  ? 'bg-rose-400 text-white' 
                  : 'bg-slate-200 text-slate-600'
              }`}>
                {isLunchClosed ? `CLOSED (Cut-off: ${formatTime12h(lunchCutoff)})` : selectedMeal === 'lunch' ? 'SELECTED' : `Cut-off: ${formatTime12h(lunchCutoff)}`}
              </span>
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
            onClick={() => !isDinnerClosed && onSelectMeal('dinner')}
            className={`rounded-2xl border-2 transition-all duration-200 overflow-hidden ${
              isDinnerClosed
                ? 'border-slate-200 opacity-60 cursor-not-allowed'
                : selectedMeal === 'dinner'
                ? 'border-indigo-500 shadow-md shadow-indigo-100 cursor-pointer'
                : 'border-slate-200 hover:border-slate-350 cursor-pointer'
            }`}
          >
            {/* Card Header */}
            <div className={`flex items-center justify-between px-4 py-2.5 ${
              isDinnerClosed ? 'bg-slate-400' : selectedMeal === 'dinner' ? 'bg-indigo-500' : 'bg-slate-100'
            }`}>
              <div className="flex items-center gap-2">
                <span className="text-lg">🌙</span>
                <span className={`font-bold text-sm tracking-wide ${
                  isDinnerClosed || selectedMeal === 'dinner' ? 'text-white' : 'text-slate-600'
                }`}>DINNER</span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                isDinnerClosed 
                  ? 'bg-slate-500 text-white' 
                  : selectedMeal === 'dinner' 
                  ? 'bg-indigo-400 text-white' 
                  : 'bg-slate-200 text-slate-600'
              }`}>
                {isDinnerClosed ? `CLOSED (Cut-off: ${formatTime12h(dinnerCutoff)})` : selectedMeal === 'dinner' ? 'SELECTED' : `Cut-off: ${formatTime12h(dinnerCutoff)}`}
              </span>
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
          👆 Tap an available meal card above to select it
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
