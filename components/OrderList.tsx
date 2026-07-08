import React, { useState } from 'react';
import { CheckCircle2, Circle, Trash2, X } from 'lucide-react';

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

interface OrderListProps {
  orders: Order[];
  onToggleVerify: (id: string, currentStatus: boolean) => Promise<void>;
  onDeleteOrder: (id: string) => Promise<void>;
}

export default function OrderList({ orders, onToggleVerify, onDeleteOrder }: OrderListProps) {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const handleVerify = async (id: string, currentStatus: boolean) => {
    setActionLoadingId(id);
    try {
      await onToggleVerify(id, currentStatus);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this order?')) {
      setActionLoadingId(id);
      try {
        await onDeleteOrder(id);
      } finally {
        setActionLoadingId(null);
      }
    }
  };

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center text-slate-500">
        <p className="font-semibold text-sm">No orders received for this date.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Mobile Card List (hidden on md screens) */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {orders.map((order) => (
          <div
            key={order.id}
            className={`bg-white rounded-2xl p-4 border transition-all ${
              order.verified ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-100'
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-bold text-slate-800">{order.student_name}</h4>
                <p className="text-xs text-slate-500 font-medium">Room: {order.room_no}</p>
              </div>
              <div className="flex space-x-2">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    order.meal === 'lunch'
                      ? 'bg-rose-50 text-rose-700 border border-rose-100'
                      : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                  }`}
                >
                  {order.meal === 'lunch' ? '☀️ Lunch' : '🌙 Dinner'}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    order.choice === 'veg'
                      ? 'bg-green-50 text-green-700 border border-green-100'
                      : 'bg-red-50 text-red-700 border border-red-100'
                  }`}
                >
                  {order.choice === 'veg' ? 'Veg' : 'Non-Veg'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
              <div className="flex items-center space-x-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={order.screenshot_url}
                  alt="Receipt thumbnail"
                  onClick={() => setLightboxUrl(order.screenshot_url)}
                  className="w-10 h-10 object-cover rounded-lg border border-slate-200 cursor-pointer hover:opacity-80 active:scale-95 transition-all"
                />
                <span className="text-[10px] text-slate-400">Click to view</span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleVerify(order.id, order.verified)}
                  disabled={actionLoadingId === order.id}
                  className={`p-2 rounded-xl flex items-center space-x-1 cursor-pointer transition-colors ${
                    order.verified
                      ? 'text-emerald-700 hover:bg-emerald-100 bg-emerald-50'
                      : 'text-slate-400 hover:bg-slate-100 bg-slate-50'
                  }`}
                >
                  {order.verified ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                  <span className="text-xs font-semibold">
                    {order.verified ? 'Verified' : 'Verify'}
                  </span>
                </button>

                <button
                  onClick={() => handleDelete(order.id)}
                  disabled={actionLoadingId === order.id}
                  className="p-2 text-red-600 hover:bg-red-50 bg-slate-50 rounded-xl cursor-pointer transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table View (hidden on mobile screens) */}
      <div className="hidden md:block overflow-hidden bg-white rounded-2xl border border-slate-150 shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-150">
              <th className="py-4 px-6 text-xs font-bold uppercase text-slate-500 tracking-wider">
                Student
              </th>
              <th className="py-4 px-6 text-xs font-bold uppercase text-slate-500 tracking-wider">
                Room
              </th>
              <th className="py-4 px-6 text-xs font-bold uppercase text-slate-500 tracking-wider">
                Meal & Choice
              </th>
              <th className="py-4 px-6 text-xs font-bold uppercase text-slate-500 tracking-wider">
                Screenshot
              </th>
              <th className="py-4 px-6 text-xs font-bold uppercase text-slate-500 tracking-wider">
                Status
              </th>
              <th className="py-4 px-6 text-xs font-bold uppercase text-slate-500 tracking-wider text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => (
              <tr
                key={order.id}
                className={`transition-colors ${
                  order.verified ? 'bg-emerald-50/10' : 'hover:bg-slate-50/50'
                }`}
              >
                <td className="py-4 px-6 text-sm font-bold text-slate-800">
                  {order.student_name}
                </td>
                <td className="py-4 px-6 text-sm font-medium text-slate-600">
                  {order.room_no}
                </td>
                <td className="py-4 px-6 text-sm">
                  <div className="flex space-x-2">
                    <span
                      className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${
                        order.meal === 'lunch'
                          ? 'bg-rose-50 text-rose-700 border border-rose-100'
                          : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                      }`}
                    >
                      {order.meal === 'lunch' ? '☀️ Lunch' : '🌙 Dinner'}
                    </span>
                    <span
                      className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${
                        order.choice === 'veg'
                          ? 'bg-green-50 text-green-700 border border-green-100'
                          : 'bg-red-50 text-red-700 border border-red-100'
                      }`}
                    >
                      {order.choice === 'veg' ? 'Veg' : 'Non-Veg'}
                    </span>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center space-x-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={order.screenshot_url}
                      alt="Receipt thumbnail"
                      onClick={() => setLightboxUrl(order.screenshot_url)}
                      className="w-12 h-12 object-cover rounded-lg border border-slate-200 cursor-pointer hover:opacity-85 active:scale-95 transition-all"
                    />
                    <span className="text-[10px] text-slate-400">Click to view</span>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <button
                    onClick={() => handleVerify(order.id, order.verified)}
                    disabled={actionLoadingId === order.id}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                      order.verified
                        ? 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                        : 'text-slate-500 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    {order.verified ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Verified</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4 text-slate-400" />
                        <span>Mark Verified</span>
                      </>
                    )}
                  </button>
                </td>
                <td className="py-4 px-6 text-right">
                  <button
                    onClick={() => handleDelete(order.id)}
                    disabled={actionLoadingId === order.id}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Lightbox / Modal Modal Overlay */}
      {lightboxUrl && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Payment Screenshot Proof</h3>
              <button
                onClick={() => setLightboxUrl(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-150 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 flex items-center justify-center max-h-[75vh] bg-slate-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxUrl}
                alt="Payment screenshot full size"
                className="max-h-[60vh] object-contain rounded-lg shadow-inner"
              />
            </div>
            <div className="p-4 bg-slate-50 text-center">
              <button
                onClick={() => setLightboxUrl(null)}
                className="px-6 py-2 bg-slate-800 text-white rounded-xl text-sm font-semibold hover:bg-slate-950 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
