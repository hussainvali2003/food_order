import React from 'react';

interface QRCodeDisplayProps {
  qrCodeUrl: string | null;
  price: number;
}

export default function QRCodeDisplay({ qrCodeUrl, price }: QRCodeDisplayProps) {
  if (!qrCodeUrl) {
    return (
      <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-center">
        <p className="font-semibold text-sm">QR Code not uploaded by admin yet.</p>
        <p className="text-xs mt-1">Please check with the hostel owner to pay for the order.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center bg-white rounded-2xl border border-slate-100">
      {/* Price header */}
      <div className="w-full flex items-center justify-between px-5 py-3 border-b border-slate-100">
        <span className="text-slate-600 font-semibold text-sm">Scan & Pay</span>
        <span className="text-emerald-600 font-extrabold text-lg">₹{price}</span>
      </div>

      {/* QR image — full width, no fixed size, no blur */}
      <div className="w-full p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={qrCodeUrl}
          alt="Payment QR Code — scan to pay"
          className="w-full h-auto block rounded-xl"
          style={{
            imageRendering: 'crisp-edges',  // prevent browser blur on scaling
            maxWidth: '100%',
          }}
        />
      </div>

      {/* Instructions */}
      <div className="w-full px-5 pb-4 text-center">
        <p className="text-slate-500 text-xs leading-relaxed">
          Open <strong>GPay / PhonePe / Paytm</strong> → Scan this QR code →
          Pay ₹{price} → Save screenshot of success screen
        </p>
      </div>
    </div>
  );
}
