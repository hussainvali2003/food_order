'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import MealSelector from '@/components/MealSelector';
import QRCodeDisplay from '@/components/QRCodeDisplay';
import OrderForm from '@/components/OrderForm';

interface MenuData {
  id?: string;
  date: string;
  lunch_veg: string;
  lunch_nonveg: string;
  dinner_veg: string;
  dinner_nonveg: string;
  price: number;
  lunch_cutoff?: string;
  dinner_cutoff?: string;
}

interface SettingsData {
  qr_code_url: string | null;
}

export default function UserPage() {
  const router = useRouter();
  const [menu, setMenu] = useState<MenuData | null>(null);
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMeal, setSelectedMeal] = useState<'lunch' | 'dinner'>('lunch');
  const [selectedChoice, setSelectedChoice] = useState<'veg' | 'nonveg'>('veg');

  const [orderSummary, setOrderSummary] = useState<{
    studentName: string;
    roomNo: string;
    meal: 'lunch' | 'dinner';
    choice: 'veg' | 'nonveg';
    price: number;
  } | null>(null);

  // Date in local timezone (YYYY-MM-DD)
  const getLocalDateString = () => {
    const tzoffset = (new Date()).getTimezoneOffset() * 60000; // offset in milliseconds
    const localISOTime = (new Date(Date.now() - tzoffset)).toISOString().slice(0, 10);
    return localISOTime;
  };

  const [dateStr] = useState(getLocalDateString());

  const checkIfCutoffPassed = (cutoffTime?: string) => {
    if (!cutoffTime) return false;
    
    const now = new Date();
    const tzoffset = now.getTimezoneOffset() * 60000;
    const currentLocalDateStr = new Date(Date.now() - tzoffset).toISOString().slice(0, 10);
    
    if (dateStr < currentLocalDateStr) return true;
    if (dateStr > currentLocalDateStr) return false;
    
    const currentLocalTimeStr = now.toTimeString().slice(0, 5); // HH:MM
    return currentLocalTimeStr > cutoffTime;
  };

  useEffect(() => {
    async function loadPageData() {
      try {
        setLoading(true);
        // Fetch menu for today
        const menuRes = await fetch(`/api/menu?date=${dateStr}`);
        if (!menuRes.ok) throw new Error("Could not load today's menu.");
        const menuData = await menuRes.json();

        // Fetch settings (QR code)
        const settingsRes = await fetch('/api/settings');
        if (!settingsRes.ok) throw new Error("Could not load QR code settings.");
        const settingsData = await settingsRes.json();

        setMenu(menuData);
        setSettings(settingsData);

        // Auto-select meal preference depending on cut-offs
        if (menuData) {
          const lunchCutoff = menuData.lunch_cutoff || '11:00';
          const dinnerCutoff = menuData.dinner_cutoff || '18:00';
          const isLunchPassed = checkIfCutoffPassed(lunchCutoff);
          const isDinnerPassed = checkIfCutoffPassed(dinnerCutoff);

          if (isLunchPassed && !isDinnerPassed) {
            setSelectedMeal('dinner');
          } else {
            setSelectedMeal('lunch');
          }
        }
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Failed to connect to the backend services.');
      } finally {
        setLoading(false);
      }
    }

    loadPageData();
  }, [dateStr]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-4 border-rose-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-slate-500 mt-3">Fetching today's menu...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="bg-red-50 border border-red-150 p-6 rounded-2xl max-w-sm text-center shadow-sm">
          <span className="text-3xl">⚠️</span>
          <h3 className="font-bold text-red-800 text-base mt-2">Error Connecting</h3>
          <p className="text-xs text-red-650 mt-1">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-5 py-2 bg-red-600 text-white text-xs font-semibold rounded-xl hover:bg-red-700 transition-colors cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (!menu) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white border border-slate-150 p-8 rounded-3xl max-w-sm text-center shadow-sm">
          <span className="text-4xl">🍽️</span>
          <h3 className="font-bold text-slate-800 text-lg mt-4">Menu not set yet</h3>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">
            The Bliss PG management has not set today's menu yet. Please check back soon or verify with the administration.
          </p>
        </div>
      </div>
    );
  }

  const selectedMealCutoff = selectedMeal === 'lunch'
    ? (menu.lunch_cutoff || '11:00')
    : (menu.dinner_cutoff || '18:00');

  const isClosed = checkIfCutoffPassed(selectedMealCutoff);

  if (orderSummary) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white border border-slate-100 p-8 rounded-3xl max-w-md w-full text-center shadow-md space-y-6">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center text-3xl mx-auto shadow-inner font-bold">
            ✓
          </div>
          <div>
            <h3 className="font-extrabold text-slate-850 text-2xl">Order Received!</h3>
            <p className="text-slate-400 text-xs mt-1">Your Bliss PG meal has been booked.</p>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-left space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Receipt Summary</h4>
            <div className="space-y-2 text-sm text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-400">User:</span>
                <span className="font-semibold text-slate-800">{orderSummary.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Room:</span>
                <span className="font-semibold text-slate-800">{orderSummary.roomNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Meal Session:</span>
                <span className="font-semibold text-slate-800 uppercase">{orderSummary.meal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Selection:</span>
                <span className={`font-bold uppercase ${orderSummary.choice === 'veg' ? 'text-green-700' : 'text-red-700'}`}>
                  {orderSummary.choice}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold">
                <span className="text-slate-800">Price Charged:</span>
                <span className="text-emerald-700">₹{orderSummary.price}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setOrderSummary(null)}
            className="w-full py-3.5 bg-rose-600 text-white font-bold rounded-2xl hover:bg-rose-700 shadow-md transition-all active:scale-[0.99] cursor-pointer"
          >
            Place Another Order
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16 flex flex-col justify-between">
      <div>
        {/* Sticky Header */}
        <header className="bg-white border-b border-slate-100 sticky top-0 z-10 shadow-sm">
          <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-rose-600 rounded-xl flex items-center justify-center text-white text-base font-bold">
                🍱
              </div>
              <div>
                <h1 className="font-extrabold text-sm text-slate-805 leading-tight">Bliss PG & Accommodation</h1>
                <p className="text-[10px] text-slate-400 font-semibold leading-tight">Juhapura, Ahmedabad — Daily Meal Booking</p>
              </div>
            </div>
            <span className="text-[11px] bg-rose-50 border border-rose-100 text-rose-600 px-2.5 py-1 rounded-full font-bold">
              {dateStr}
            </span>
          </div>
        </header>

        {/* Content Area */}
        <main className="max-w-md mx-auto px-4 mt-5 space-y-4">

          {/* ── SECTION 1: Select Your Meal ── */}
          <section className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="flex items-center gap-2.5 px-5 pt-5 pb-4 border-b border-slate-100">
              <span className="w-6 h-6 bg-rose-600 text-white text-xs font-extrabold rounded-full flex items-center justify-center shrink-0">1</span>
              <h2 className="font-bold text-slate-800 text-sm">Select Your Meal</h2>
            </div>
            <div className="px-5 py-4">
              <MealSelector
                menu={menu}
                selectedMeal={selectedMeal}
                selectedChoice={selectedChoice}
                onSelectMeal={setSelectedMeal}
                onSelectChoice={setSelectedChoice}
                dateStr={dateStr}
              />
            </div>
          </section>

          {/* ── SECTION 2: Scan & Pay ── */}
          <section className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="flex items-center gap-2.5 px-5 pt-5 pb-4 border-b border-slate-100">
              <span className="w-6 h-6 bg-rose-600 text-white text-xs font-extrabold rounded-full flex items-center justify-center shrink-0">2</span>
              <h2 className="font-bold text-slate-800 text-sm">Scan QR & Pay</h2>
            </div>
            <div className="px-5 py-4">
              <QRCodeDisplay qrCodeUrl={settings?.qr_code_url ?? null} price={menu.price} />
            </div>
          </section>

          {/* ── SECTION 3: Your Details + Submit ── */}
          <section className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="flex items-center gap-2.5 px-5 pt-5 pb-4 border-b border-slate-100">
              <span className="w-6 h-6 bg-rose-600 text-white text-xs font-extrabold rounded-full flex items-center justify-center shrink-0">3</span>
              <h2 className="font-bold text-slate-800 text-sm">Your Details & Submit</h2>
            </div>
            <div className="px-5 py-5">
              <OrderForm
                selectedMeal={selectedMeal}
                selectedChoice={selectedChoice}
                price={menu.price}
                date={dateStr}
                onOrderSuccess={setOrderSummary}
                isClosed={isClosed}
              />
            </div>
          </section>

        </main>
      </div>

      {/* Unobtrusive Footer with Admin Entry Point */}
      <footer className="max-w-md mx-auto text-center py-8 text-slate-400 text-[11px] font-semibold space-y-1">
        <p>© 2026 Bliss PG and Accommodation</p>
        <button
          onClick={() => router.push('/admin')}
          className="text-rose-600 hover:text-rose-700 underline cursor-pointer focus:outline-none"
        >
          Admin Access
        </button>
      </footer>
    </div>
  );
}
