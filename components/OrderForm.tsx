import React, { useState, useRef } from 'react';

interface OrderFormProps {
  selectedMeal: 'lunch' | 'dinner';
  selectedChoice: 'veg' | 'nonveg';
  price: number;
  date: string;
  onOrderSuccess: (summary: {
    studentName: string;
    roomNo: string;
    meal: 'lunch' | 'dinner';
    choice: 'veg' | 'nonveg';
    price: number;
  }) => void;
  isClosed: boolean;
}

export default function OrderForm({
  selectedMeal,
  selectedChoice,
  price,
  date,
  onOrderSuccess,
  isClosed,
}: OrderFormProps) {
  const [studentName, setStudentName] = useState('');
  const [roomNo, setRoomNo] = useState('');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Client-side image compression using HTML5 Canvas
  const compressImage = (file: File, maxWidth = 1000): Promise<Blob> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Resize if width exceeds max
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(file); // fallback to original file
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (blob) => {
              resolve(blob || file);
            },
            'image/jpeg',
            0.85 // quality compression factor
          );
        };
        img.onerror = () => resolve(file); // fallback
      };
      reader.onerror = () => resolve(file); // fallback
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setStatusMessage('Error: Only image files are allowed.');
        setScreenshot(null);
        setScreenshotPreview(null);
        return;
      }
      setScreenshot(file);
      setStatusMessage(null);

      // Create preview URL
      const url = URL.createObjectURL(file);
      setScreenshotPreview(url);
    }
  };

  const submitOrder = async (bypassDuplicate = false) => {
    if (isClosed) {
      setStatusMessage('Error: Order placement is closed for this meal.');
      return;
    }
    if (!studentName.trim() || !roomNo.trim()) {
      setStatusMessage('Error: Name and Room Number are required.');
      return;
    }
    if (!screenshot) {
      setStatusMessage('Error: Please upload a payment screenshot.');
      return;
    }

    setLoading(true);
    setStatusMessage(bypassDuplicate ? 'Submitting order...' : 'Compressing screenshot...');

    try {
      // 1. Compress screenshot client-side
      const compressedBlob = await compressImage(screenshot);
      
      // 2. Prepare FormData
      const formData = new FormData();
      formData.append('student_name', studentName.trim());
      formData.append('room_no', roomNo.trim());
      formData.append('meal', selectedMeal);
      formData.append('choice', selectedChoice);
      formData.append('date', date);
      formData.append('bypass', bypassDuplicate ? 'true' : 'false');
      formData.append('file', compressedBlob, screenshot.name);

      setStatusMessage('Sending order to server...');
      
      const response = await fetch('/api/orders', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit order');
      }

      // Check for duplicate warning from server
      if (result.duplicate) {
        setLoading(false);
        setStatusMessage(null);
        setShowDuplicateWarning(true);
        return;
      }

      // Successful order submission
      onOrderSuccess({
        studentName: studentName.trim(),
        roomNo: roomNo.trim(),
        meal: selectedMeal,
        choice: selectedChoice,
        price,
      });
    } catch (err: any) {
      console.error(err);
      setStatusMessage(`Error: ${err.message || 'Something went wrong. Please try again.'}`);
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDuplicateWarning(false);
    submitOrder(false);
  };

  const handleConfirmDuplicate = () => {
    setShowDuplicateWarning(false);
    submitOrder(true);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Name & Room fields */}
      <div className="space-y-4">
        
        <div>
          <label htmlFor="studentName" className="block text-slate-500 text-xs font-medium mb-1">
            Full Name
          </label>
          <input
            id="studentName"
            type="text"
            required
            disabled={loading || isClosed}
            placeholder="e.g. Rahul Sharma"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 bg-white text-slate-800 placeholder-slate-400 text-sm transition-all disabled:opacity-60"
          />
        </div>

        <div>
          <label htmlFor="roomNo" className="block text-slate-500 text-xs font-medium mb-1">
            Room Number
          </label>
          <input
            id="roomNo"
            type="text"
            required
            disabled={loading || isClosed}
            placeholder="e.g. 104-B"
            value={roomNo}
            onChange={(e) => setRoomNo(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 bg-white text-slate-800 placeholder-slate-400 text-sm transition-all disabled:opacity-60"
          />
        </div>
      </div>

      {/* Payment Screenshot Upload */}
      <div>
        <label className="block text-slate-700 font-semibold text-sm mb-3">
          Upload Payment Screenshot
        </label>

        <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 hover:border-slate-300 rounded-2xl p-4 bg-slate-50 transition-colors">
          <input
            type="file"
            ref={fileInputRef}
            required
            accept="image/*"
            disabled={loading || isClosed}
            onChange={handleFileChange}
            className="hidden"
            id="screenshot-upload"
          />
          
          {screenshotPreview ? (
            <div className="text-center space-y-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={screenshotPreview}
                alt="Screenshot Preview"
                className="max-h-48 rounded-lg object-contain mx-auto shadow-sm border border-slate-100"
              />
              <p className="text-xs text-slate-500 font-medium truncate max-w-xs mx-auto">
                {screenshot?.name}
              </p>
              <button
                type="button"
                disabled={loading || isClosed}
                onClick={() => fileInputRef.current?.click()}
                className="text-xs text-rose-600 font-semibold hover:text-rose-700 cursor-pointer disabled:opacity-60"
              >
                Change Screenshot
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={loading || isClosed}
              onClick={() => fileInputRef.current?.click()}
              className="text-center py-4 px-2 w-full focus:outline-none cursor-pointer flex flex-col items-center justify-center space-y-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span className="text-3xl">📷</span>
              <span className="text-sm font-semibold text-slate-600">Select Image File</span>
              <span className="text-xs text-slate-400">Capture or choose your payment proof</span>
            </button>
          )}
        </div>
      </div>

      {/* Status Messages */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl text-sm font-medium ${
            statusMessage.startsWith('Error:')
              ? 'bg-red-50 text-red-700 border border-red-100'
              : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
          }`}
        >
          {statusMessage}
        </div>
      )}

      {/* Soft Duplicate Warning Overlay/Alert */}
      {showDuplicateWarning && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-2xl space-y-3">
          <div className="flex items-start">
            <span className="text-xl mr-2">⚠️</span>
            <div>
              <h4 className="font-bold text-sm text-amber-800">Duplicate Order Warning</h4>
              <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                You have already ordered {selectedMeal} ({selectedChoice}) for today. Submit anyway to place another order?
              </p>
            </div>
          </div>
          <div className="flex space-x-3 justify-end text-xs">
            <button
              type="button"
              onClick={() => setShowDuplicateWarning(false)}
              className="px-4 py-2 bg-white border border-amber-200 rounded-lg text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDuplicate}
              className="px-4 py-2 bg-amber-600 text-white rounded-lg font-semibold hover:bg-amber-700 cursor-pointer"
            >
              Confirm & Submit
            </button>
          </div>
        </div>
      )}

      {/* Submit Button */}
      {!showDuplicateWarning && (
        <button
          type="submit"
          disabled={loading || isClosed}
          className={`w-full py-4 rounded-2xl text-white font-bold text-base transition-all shadow-md cursor-pointer ${
            loading || isClosed
              ? 'bg-slate-400 shadow-none cursor-not-allowed'
              : 'bg-rose-600 hover:bg-rose-700 hover:shadow-lg active:scale-[0.99]'
          }`}
        >
          {isClosed ? 'Ordering Closed for this Meal' : loading ? 'Processing Order...' : `Place Order (₹${price})`}
        </button>
      )}
    </form>
  );
}
