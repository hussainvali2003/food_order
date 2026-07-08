'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, DollarSign, LogOut, QrCode, Save, Utensils } from 'lucide-react';
import CountsSummary from './CountsSummary';
import OrderList from './OrderList';
import QRCropperModal from './QRCropperModal';

interface Order {
  id: string;
  date: string;
  meal: string;
  choice: string;
  student_name: string;
  room_no: string;
  screenshot_url: string;
  verified: boolean;
  created_at: string;
}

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

function Time12hSelector({
  value,
  onChange
}: {
  value: string;
  onChange: (newValue: string) => void;
}) {
  const [hStr, mStr] = (value || '11:00').split(':');
  let h = parseInt(hStr, 10);
  const m = mStr || '00';
  if (isNaN(h)) h = 11;
  const currentAmpm = h >= 12 ? 'PM' : 'AM';
  const currentHour12 = h % 12 === 0 ? 12 : h % 12;
  const currentHourStr = String(currentHour12).padStart(2, '0');

  const hoursList = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
  const minutesList = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];

  const handleHourChange = (newHour: string) => {
    let finalH = parseInt(newHour, 10);
    if (currentAmpm === 'PM' && finalH < 12) finalH += 12;
    if (currentAmpm === 'AM' && finalH === 12) finalH = 0;
    onChange(`${String(finalH).padStart(2, '0')}:${m}`);
  };

  const handleMinuteChange = (newMin: string) => {
    onChange(`${hStr.padStart(2, '0')}:${newMin}`);
  };

  const handleAmpmChange = (newAmpm: string) => {
    let finalH = currentHour12;
    if (newAmpm === 'PM' && finalH < 12) finalH += 12;
    if (newAmpm === 'AM' && finalH === 12) finalH = 0;
    onChange(`${String(finalH).padStart(2, '0')}:${m}`);
  };

  return (
    <div className="flex items-center gap-1.5">
      <select
        value={currentHourStr}
        onChange={(e) => handleHourChange(e.target.value)}
        className="text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-rose-450"
      >
        {hoursList.map((hr) => (
          <option key={hr} value={hr}>{hr}</option>
        ))}
      </select>
      <span className="text-slate-400 font-bold text-xs">:</span>
      <select
        value={m}
        onChange={(e) => handleMinuteChange(e.target.value)}
        className="text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-rose-450"
      >
        {minutesList.map((mn) => (
          <option key={mn} value={mn}>{mn}</option>
        ))}
      </select>
      <select
        value={currentAmpm}
        onChange={(e) => handleAmpmChange(e.target.value)}
        className="text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-rose-450"
      >
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  );
}

export default function AdminDashboardClient() {
  const router = useRouter();
  
  // Date selection (YYYY-MM-DD local)
  const getLocalDateString = () => {
    const tzoffset = (new Date()).getTimezoneOffset() * 60000;
    return (new Date(Date.now() - tzoffset)).toISOString().slice(0, 10);
  };
  
  const [selectedDate, setSelectedDate] = useState(getLocalDateString());
  
  // Dashboard state
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuData>({
    date: selectedDate,
    lunch_veg: '',
    lunch_nonveg: '',
    dinner_veg: '',
    dinner_nonveg: '',
    price: 70,
    lunch_cutoff: '11:00',
    dinner_cutoff: '18:00',
  });
  const [settings, setSettings] = useState<SettingsData>({ qr_code_url: null });
  
  // Loading & status states
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [savingMenu, setSavingMenu] = useState(false);
  const [uploadingQR, setUploadingQR] = useState(false);
  const [menuMessage, setMenuMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [qrMessage, setQrMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  // QR crop modal state
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);

  // Fetch orders and menu for the selected date
  const fetchData = async (date: string) => {
    try {
      setLoadingOrders(true);
      setLoadingMenu(true);
      
      // 1. Fetch Orders
      const ordersRes = await fetch(`/api/orders?date=${date}`);
      if (ordersRes.status === 401) {
        router.push('/admin/login');
        return;
      }
      const ordersData = await ordersRes.json();
      setOrders(ordersData || []);

      // 2. Fetch Menu
      const menuRes = await fetch(`/api/menu?date=${date}`);
      const menuData = await menuRes.json();
      if (menuData) {
        setMenu(menuData);
      } else {
        // Clear menu inputs for new date
        setMenu({
          date: date,
          lunch_veg: '',
          lunch_nonveg: '',
          dinner_veg: '',
          dinner_nonveg: '',
          price: 70,
          lunch_cutoff: '11:00',
          dinner_cutoff: '18:00',
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoadingOrders(false);
      setLoadingMenu(false);
    }
  };

  // Fetch QR Code settings once on mount
  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data) {
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  useEffect(() => {
    fetchData(selectedDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  useEffect(() => {
    fetchSettings();
  }, []);

  // Save/Update today's menu
  const handleSaveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMenu(true);
    setMenuMessage(null);
    try {
      const res = await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...menu,
          date: selectedDate, // ensure matching date
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save menu');
      }

      setMenu(data);
      setMenuMessage({ text: 'Menu saved successfully!', type: 'success' });
    } catch (err: any) {
      setMenuMessage({ text: err.message || 'Error saving menu', type: 'error' });
    } finally {
      setSavingMenu(false);
    }
  };

  // Step 1: Admin picks a file → open crop modal
  const handleQRUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setQrMessage(null);
    // Reset file input so same file can be selected again
    e.target.value = '';
    // Open the cropper modal
    setPendingCropFile(file);
  };

  // Step 2: Admin confirms crop → upload the cropped blob
  const uploadCroppedBlob = async (blob: Blob) => {
    setPendingCropFile(null);
    setUploadingQR(true);
    setQrMessage(null);

    const formData = new FormData();
    // Give the cropped file a sensible name
    formData.append('file', blob, 'qrcode_cropped.png');

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload QR code');
      }

      setSettings({ qr_code_url: data.qr_code_url });
      setQrMessage({ text: '✅ QR code uploaded and ready!', type: 'success' });
    } catch (err: any) {
      setQrMessage({ text: err.message || 'Error uploading QR code', type: 'error' });
    } finally {
      setUploadingQR(false);
    }
  };

  // Toggle Verification status of an order
  const handleToggleVerify = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified: !currentStatus }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to verify order');
      }

      const updatedOrder = await res.json();
      
      // Update local state
      setOrders(orders.map((o) => (o.id === id ? updatedOrder : o)));
    } catch (err: any) {
      alert(`Error toggling verify: ${err.message}`);
    }
  };

  // Delete an order
  const handleDeleteOrder = async (id: string) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to delete order');
      }

      // Remove from local state
      setOrders(orders.filter((o) => o.id !== id));
    } catch (err: any) {
      alert(`Error deleting order: ${err.message}`);
    }
  };

  // Logout admin
  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Generate date tabs for the last 7 days
  const getDateOptions = () => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const localStr = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      
      // Label helper (Today, Yesterday, Date)
      let label = localStr;
      if (i === 0) label = '☀️ Today';
      else if (i === 1) label = ' Yesterday';
      
      dates.push({ value: localStr, label });
    }
    return dates;
  };

  const last7Days = getDateOptions();

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 px-6 py-4 shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="font-extrabold text-2xl text-slate-800 tracking-tight">Bliss PG Admin Dashboard</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Bliss PG and Accommodation — Meal menu & order tracking</p>
          </div>
          <div className="flex items-center space-x-3 w-full sm:w-auto justify-between sm:justify-end">
            <button
              onClick={() => router.push('/')}
              className="text-xs font-semibold px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer"
            >
              User View
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1.5 text-xs font-bold px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main content grid */}
      <main className="max-w-6xl mx-auto px-4 md:px-6 mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Menu Management & QR Code */}
        <div className="space-y-6 lg:col-span-1">

          {/* ── Menu Planner Card ── */}
          <section className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            {/* Card Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-2">
                <Utensils className="w-4 h-4 text-rose-600" />
                <h2 className="font-extrabold text-slate-800 text-base">Menu Planner</h2>
              </div>
              <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-xl">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs font-bold text-slate-600">{selectedDate}</span>
              </div>
            </div>

            <form onSubmit={handleSaveMenu} className="p-5 space-y-5">

              {/* ── Live Preview Board ── */}
              {(menu.lunch_veg || menu.lunch_nonveg || menu.dinner_veg || menu.dinner_nonveg) && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">👁 Live Preview — what users will see</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="space-y-1">
                      <p className="font-bold text-rose-600 flex items-center gap-1">☀️ Lunch</p>
                      {menu.lunch_veg && <p className="text-slate-600"><span className="font-bold text-green-700">V:</span> {menu.lunch_veg}</p>}
                      {menu.lunch_nonveg && <p className="text-slate-600"><span className="font-bold text-red-600">NV:</span> {menu.lunch_nonveg}</p>}
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-indigo-600 flex items-center gap-1">🌙 Dinner</p>
                      {menu.dinner_veg && <p className="text-slate-600"><span className="font-bold text-green-700">V:</span> {menu.dinner_veg}</p>}
                      {menu.dinner_nonveg && <p className="text-slate-600"><span className="font-bold text-red-600">NV:</span> {menu.dinner_nonveg}</p>}
                    </div>
                  </div>
                </div>
              )}

              {/* ── LUNCH Block ── */}
              <div className="rounded-2xl border-2 border-rose-100 overflow-hidden">
                {/* Lunch Header */}
                <div className="bg-rose-500 px-4 py-2.5 flex items-center gap-2">
                  <span className="text-white text-base">☀️</span>
                  <span className="text-white font-extrabold text-sm tracking-wide">LUNCH</span>
                </div>

                <div className="bg-white divide-y divide-slate-100">
                  {/* Veg */}
                  <div className="p-3 flex items-start gap-3">
                    <span className="mt-1 shrink-0 inline-flex items-center px-2 py-0.5 rounded-md bg-green-50 border border-green-200 text-green-700 text-[10px] font-extrabold">
                      VEG
                    </span>
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="e.g. Paneer Masala, Dal Fry, Phulka"
                        value={menu.lunch_veg}
                        onChange={(e) => setMenu({ ...menu, lunch_veg: e.target.value })}
                        className="w-full text-sm text-slate-800 placeholder-slate-300 bg-transparent focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Non-Veg */}
                  <div className="p-3 flex items-start gap-3">
                    <span className="mt-1 shrink-0 inline-flex items-center px-1.5 py-0.5 rounded-md bg-red-50 border border-red-200 text-red-700 text-[10px] font-extrabold">
                      N-VEG
                    </span>
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="e.g. Chicken Curry, Steamed Rice"
                        value={menu.lunch_nonveg}
                        onChange={(e) => setMenu({ ...menu, lunch_nonveg: e.target.value })}
                        className="w-full text-sm text-slate-800 placeholder-slate-300 bg-transparent focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Cut-off Time */}
                  <div className="p-3 flex items-center justify-between border-t border-slate-100 bg-slate-50/50">
                    <span className="text-xs font-bold text-slate-500">Order Cut-off Time</span>
                    <Time12hSelector
                      value={menu.lunch_cutoff || '11:00'}
                      onChange={(newValue) => setMenu({ ...menu, lunch_cutoff: newValue })}
                    />
                  </div>
                </div>
              </div>

              {/* ── DINNER Block ── */}
              <div className="rounded-2xl border-2 border-indigo-100 overflow-hidden">
                {/* Dinner Header */}
                <div className="bg-indigo-500 px-4 py-2.5 flex items-center gap-2">
                  <span className="text-white text-base">🌙</span>
                  <span className="text-white font-extrabold text-sm tracking-wide">DINNER</span>
                </div>

                <div className="bg-white divide-y divide-slate-100">
                  {/* Veg */}
                  <div className="p-3 flex items-start gap-3">
                    <span className="mt-1 shrink-0 inline-flex items-center px-2 py-0.5 rounded-md bg-green-50 border border-green-200 text-green-700 text-[10px] font-extrabold">
                      VEG
                    </span>
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="e.g. Dal Makhani, Jeera Rice, Roti"
                        value={menu.dinner_veg}
                        onChange={(e) => setMenu({ ...menu, dinner_veg: e.target.value })}
                        className="w-full text-sm text-slate-800 placeholder-slate-300 bg-transparent focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Non-Veg */}
                  <div className="p-3 flex items-start gap-3">
                    <span className="mt-1 shrink-0 inline-flex items-center px-1.5 py-0.5 rounded-md bg-red-50 border border-red-200 text-red-700 text-[10px] font-extrabold">
                      N-VEG
                    </span>
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="e.g. Egg Masala, Parotta"
                        value={menu.dinner_nonveg}
                        onChange={(e) => setMenu({ ...menu, dinner_nonveg: e.target.value })}
                        className="w-full text-sm text-slate-800 placeholder-slate-300 bg-transparent focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Cut-off Time */}
                  <div className="p-3 flex items-center justify-between border-t border-slate-100 bg-slate-50/50">
                    <span className="text-xs font-bold text-slate-500">Order Cut-off Time</span>
                    <Time12hSelector
                      value={menu.dinner_cutoff || '18:00'}
                      onChange={(newValue) => setMenu({ ...menu, dinner_cutoff: newValue })}
                    />
                  </div>
                </div>
              </div>

              {/* ── Price Row ── */}
              <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3">
                <span className="text-sm font-bold text-slate-700">Price per Meal</span>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 font-bold text-sm">₹</span>
                  <input
                    type="number"
                    min="1"
                    value={menu.price}
                    onChange={(e) => setMenu({ ...menu, price: Number(e.target.value) })}
                    className="w-16 text-center font-extrabold text-slate-800 text-sm bg-white border border-slate-200 rounded-xl px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-rose-400"
                  />
                </div>
              </div>

              {/* Status Message */}
              {menuMessage && (
                <div className={`px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  menuMessage.type === 'success'
                    ? 'bg-green-50 text-green-700 border border-green-100'
                    : 'bg-red-50 text-red-700 border border-red-100'
                }`}>
                  <span>{menuMessage.type === 'success' ? '✅' : '❌'}</span>
                  {menuMessage.text}
                </div>
              )}

              {/* Save Button */}
              <button
                type="submit"
                disabled={savingMenu || loadingMenu}
                className="w-full py-3.5 bg-rose-600 hover:bg-rose-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-extrabold text-sm rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all active:scale-[0.99]"
              >
                <Save className="w-4 h-4" />
                {savingMenu ? 'Saving Menu...' : 'Save Today\'s Menu'}
              </button>
            </form>
          </section>

          {/* QR Code Upload Card */}
          <section className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            {/* Card Header */}
            <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100 bg-slate-50">
              <QrCode className="w-4 h-4 text-rose-600" />
              <h2 className="font-extrabold text-slate-800 text-base">Payment QR Code</h2>
            </div>

            <div className="p-5 space-y-4">
              {/* Current QR preview — large and clear */}
              {settings.qr_code_url ? (
                <div className="flex flex-col items-center gap-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest self-start">
                    Current QR Code (active)
                  </p>
                  <div className="w-full border-2 border-emerald-100 rounded-2xl p-3 bg-emerald-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={settings.qr_code_url}
                      alt="Active UPI QR Code"
                      className="w-full h-auto block rounded-xl"
                      style={{ imageRendering: 'crisp-edges' }}
                    />
                  </div>
                  <p className="text-[10px] text-emerald-600 font-semibold">
                    ✅ QR is live — users can scan this to pay
                  </p>
                </div>
              ) : (
                <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl text-center bg-slate-50">
                  <span className="text-3xl">📷</span>
                  <p className="text-xs text-slate-500 font-semibold mt-2">No QR code uploaded yet</p>
                  <p className="text-[10px] text-slate-400 mt-1">Upload your PhonePe / GPay / Paytm QR below</p>
                </div>
              )}

              {/* Upload button */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-600">
                  {settings.qr_code_url ? 'Replace QR Code' : 'Upload QR Code'}
                </label>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  After selecting your screenshot, a <strong>crop tool</strong> will open — drag to select only the QR code area for a clean, sharp result.
                </p>
                <label
                  className={`flex items-center justify-center gap-2 w-full py-3 rounded-2xl text-sm font-bold border-2 border-dashed cursor-pointer transition-all ${
                    uploadingQR
                      ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-white border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-400'
                  }`}
                >
                  {uploadingQR ? (
                    <>
                      <div className="w-4 h-4 border-2 border-rose-400 border-t-transparent rounded-full animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      ✂️ Select & Crop QR Image
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingQR}
                        onChange={handleQRUpload}
                        className="hidden"
                      />
                    </>
                  )}
                </label>
              </div>

              {/* Status message */}
              {qrMessage && (
                <div className={`px-4 py-3 rounded-xl text-xs font-semibold ${
                  qrMessage.type === 'success'
                    ? 'bg-green-50 text-green-700 border border-green-100'
                    : 'bg-red-50 text-red-700 border border-red-100'
                }`}>
                  {qrMessage.text}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* QR Crop Modal — rendered outside the left column so it overlays everything */}
        {pendingCropFile && (
          <QRCropperModal
            imageFile={pendingCropFile}
            onConfirm={uploadCroppedBlob}
            onCancel={() => setPendingCropFile(null)}
          />
        )}

        {/* Right Column: Date Select + Stats Cards + Order List */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Date Filters */}
          <section className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 space-y-3">
            <h3 className="text-slate-800 font-extrabold text-sm">Select Orders Date</h3>
            <div className="flex flex-wrap gap-2">
              {last7Days.map((d) => (
                <button
                  key={d.value}
                  onClick={() => setSelectedDate(d.value)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedDate === d.value
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {d.label}
                </button>
              ))}
              <div className="ml-auto flex items-center">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    if (e.target.value) setSelectedDate(e.target.value);
                  }}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border-0 rounded-xl text-xs font-bold text-slate-600 focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>
            </div>
          </section>

          {/* Counts Dashboard Summary */}
          {loadingOrders ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-slate-100/50 animate-pulse rounded-3xl h-36 border border-slate-100"></div>
              ))}
            </div>
          ) : (
            <CountsSummary orders={orders} />
          )}

          {/* Order Details list */}
          <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-extrabold text-slate-850 text-base">
                Today's Orders ({orders.length})
              </h2>
              <span className="text-xs text-slate-400 font-semibold">{selectedDate}</span>
            </div>
            
            {loadingOrders ? (
              <div className="py-12 flex flex-col items-center justify-center">
                <div className="w-8 h-8 border-4 border-rose-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-500 text-xs font-semibold mt-3">Loading order details...</p>
              </div>
            ) : (
              <OrderList
                orders={orders}
                onToggleVerify={handleToggleVerify}
                onDeleteOrder={handleDeleteOrder}
              />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
