'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';

// Fixed internal canvas dimensions — no dynamic sizing that causes mismatch
const CANVAS_W = 320;
const CANVAS_H = 400;
const HANDLE_SIZE = 16;
const MIN_CROP = 40;

interface Props {
  imageFile: File;
  onConfirm: (croppedBlob: Blob) => void;
  onCancel: () => void;
}

interface Rect { x: number; y: number; w: number; h: number; }

export default function QRCropperModal({ imageFile, onConfirm, onCancel }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  // imgRect: the area within the canvas where the image is drawn (letterboxed to fit)
  const [imgRect, setImgRect] = useState<Rect>({ x: 0, y: 0, w: CANVAS_W, h: CANVAS_H });
  // crop: selection box in canvas pixel coordinates (clamped within imgRect)
  const [crop, setCrop] = useState<Rect>({ x: 10, y: 10, w: CANVAS_W - 20, h: CANVAS_H - 20 });
  const [dragging, setDragging] = useState<string | null>(null);
  // useRef for drag start so callbacks don't go stale
  const dragRef = useRef({ mx: 0, my: 0, cx: 0, cy: 0, cw: 0, ch: 0, ir: { x: 0, y: 0, w: CANVAS_W, h: CANVAS_H } });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // ── Load image and compute letterbox rect ──────────────────────────────
  useEffect(() => {
    const url = URL.createObjectURL(imageFile);
    const image = new Image();
    image.onload = () => {
      // Scale image to fit inside CANVAS_W × CANVAS_H, maintaining aspect ratio
      const scale = Math.min(CANVAS_W / image.naturalWidth, CANVAS_H / image.naturalHeight);
      const dw = Math.floor(image.naturalWidth * scale);
      const dh = Math.floor(image.naturalHeight * scale);
      const dx = Math.floor((CANVAS_W - dw) / 2);
      const dy = Math.floor((CANVAS_H - dh) / 2);

      const ir: Rect = { x: dx, y: dy, w: dw, h: dh };
      setImg(image);
      setImgRect(ir);
      // Initial crop = full image area (admin crops from here)
      setCrop({ x: dx + 2, y: dy + 2, w: dw - 4, h: dh - 4 });
      URL.revokeObjectURL(url);
    };
    image.src = url;
  }, [imageFile]);

  // ── Redraw canvas whenever crop or image changes ───────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d')!;

    // 1. Dark background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // 2. Draw the full image (letterboxed)
    ctx.drawImage(img, imgRect.x, imgRect.y, imgRect.w, imgRect.h);

    // 3. Dark overlay on top of whole canvas
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // 4. Cut out the crop region and re-draw the image there (sharp, unmasked)
    const { x: cx, y: cy, w: cw, h: ch } = crop;

    // Map canvas crop coordinates back to image source coordinates
    const sx = Math.max(0, ((cx - imgRect.x) / imgRect.w) * img.naturalWidth);
    const sy = Math.max(0, ((cy - imgRect.y) / imgRect.h) * img.naturalHeight);
    const sw = Math.min(img.naturalWidth - sx, (cw / imgRect.w) * img.naturalWidth);
    const sh = Math.min(img.naturalHeight - sy, (ch / imgRect.h) * img.naturalHeight);

    if (sw > 0 && sh > 0) {
      ctx.drawImage(img, sx, sy, sw, sh, cx, cy, cw, ch);
    }

    // 5. Crop border
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, cy, cw, ch);

    // 6. Rule-of-thirds grid inside crop
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(cx + cw / 3, cy); ctx.lineTo(cx + cw / 3, cy + ch);
    ctx.moveTo(cx + (2 * cw) / 3, cy); ctx.lineTo(cx + (2 * cw) / 3, cy + ch);
    ctx.moveTo(cx, cy + ch / 3); ctx.lineTo(cx + cw, cy + ch / 3);
    ctx.moveTo(cx, cy + (2 * ch) / 3); ctx.lineTo(cx + cw, cy + (2 * ch) / 3);
    ctx.stroke();

    // 7. Corner handles (red squares)
    ctx.fillStyle = '#f43f5e';
    const hs = HANDLE_SIZE;
    ctx.fillRect(cx, cy, hs, hs);                          // top-left
    ctx.fillRect(cx + cw - hs, cy, hs, hs);               // top-right
    ctx.fillRect(cx, cy + ch - hs, hs, hs);               // bottom-left
    ctx.fillRect(cx + cw - hs, cy + ch - hs, hs, hs);    // bottom-right
  }, [img, imgRect, crop]);

  // ── Convert browser event position → canvas logical coordinates ────────
  // This accounts for CSS scaling (canvas displayed via w-full but logical size is CANVAS_W×CANVAS_H)
  const toCanvasPos = (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;   // CSS display may scale the canvas
    const scaleY = CANVAS_H / rect.height;
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  // ── Determine which handle (if any) was clicked ────────────────────────
  const getHandle = (x: number, y: number): string | null => {
    const { x: cx, y: cy, w: cw, h: ch } = crop;
    const hs = HANDLE_SIZE;
    if (x >= cx && x <= cx + hs && y >= cy && y <= cy + hs) return 'tl';
    if (x >= cx + cw - hs && x <= cx + cw && y >= cy && y <= cy + hs) return 'tr';
    if (x >= cx && x <= cx + hs && y >= cy + ch - hs && y <= cy + ch) return 'bl';
    if (x >= cx + cw - hs && x <= cx + cw && y >= cy + ch - hs && y <= cy + ch) return 'br';
    if (x >= cx && x <= cx + cw && y >= cy && y <= cy + ch) return 'move';
    return null;
  };

  // ── Pointer down ───────────────────────────────────────────────────────
  const onDown = (e: React.MouseEvent | React.TouchEvent) => {
    const { x, y } = toCanvasPos(e);
    const handle = getHandle(x, y);
    if (!handle) return;
    e.preventDefault();
    dragRef.current = {
      mx: x, my: y,
      cx: crop.x, cy: crop.y, cw: crop.w, ch: crop.h,
      ir: imgRect,
    };
    setDragging(handle);
  };

  // ── Pointer move ───────────────────────────────────────────────────────
  const onMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!dragging) return;
    e.preventDefault();
    const { x: mx, y: my } = toCanvasPos(e as React.MouseEvent | React.TouchEvent);
    const { mx: sx, my: sy, cx, cy, cw, ch, ir } = dragRef.current;
    const dx = mx - sx;
    const dy = my - sy;

    let nx = cx, ny = cy, nw = cw, nh = ch;

    if (dragging === 'move') {
      nx = Math.max(ir.x, Math.min(ir.x + ir.w - cw, cx + dx));
      ny = Math.max(ir.y, Math.min(ir.y + ir.h - ch, cy + dy));
    } else if (dragging === 'tl') {
      nx = Math.min(cx + cw - MIN_CROP, cx + dx);
      ny = Math.min(cy + ch - MIN_CROP, cy + dy);
      nw = cw - (nx - cx);
      nh = ch - (ny - cy);
    } else if (dragging === 'tr') {
      ny = Math.min(cy + ch - MIN_CROP, cy + dy);
      nh = ch - (ny - cy);
      nw = Math.max(MIN_CROP, cw + dx);
    } else if (dragging === 'bl') {
      nx = Math.min(cx + cw - MIN_CROP, cx + dx);
      nw = cw - (nx - cx);
      nh = Math.max(MIN_CROP, ch + dy);
    } else if (dragging === 'br') {
      nw = Math.max(MIN_CROP, cw + dx);
      nh = Math.max(MIN_CROP, ch + dy);
    }

    // Clamp all edges to the image rect boundaries
    nx = Math.max(ir.x, nx);
    ny = Math.max(ir.y, ny);
    nw = Math.min(ir.x + ir.w - nx, nw);
    nh = Math.min(ir.y + ir.h - ny, nh);

    setCrop({ x: nx, y: ny, w: nw, h: nh });
  }, [dragging]);

  const onUp = () => setDragging(null);

  // ── Export cropped image at original resolution ────────────────────────
  const exportCrop = (callback: (blob: Blob) => void) => {
    if (!img) return;
    const sx = Math.max(0, ((crop.x - imgRect.x) / imgRect.w) * img.naturalWidth);
    const sy = Math.max(0, ((crop.y - imgRect.y) / imgRect.h) * img.naturalHeight);
    const sw = Math.min(img.naturalWidth - sx, (crop.w / imgRect.w) * img.naturalWidth);
    const sh = Math.min(img.naturalHeight - sy, (crop.h / imgRect.h) * img.naturalHeight);

    const out = document.createElement('canvas');
    out.width = Math.round(sw);
    out.height = Math.round(sh);
    out.getContext('2d')!.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    out.toBlob(b => { if (b) callback(b); }, 'image/png', 1.0);
  };

  const handlePreview = () => {
    exportCrop(blob => {
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
    });
  };

  const handleConfirm = () => exportCrop(onConfirm);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-3">
      <div className="bg-white rounded-3xl w-full max-w-xs shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-100">
          <h3 className="font-extrabold text-slate-800 text-sm">✂️ Crop to QR Code</h3>
          <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
            Drag the <span className="text-rose-500 font-bold">red corners</span> to resize ·
            Drag inside to move the box
          </p>
        </div>

        {/* Canvas */}
        <div className="p-3 bg-slate-100">
          {img ? (
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="w-full rounded-xl cursor-crosshair touch-none select-none block"
              onMouseDown={onDown}
              onMouseMove={onMove}
              onMouseUp={onUp}
              onMouseLeave={onUp}
              onTouchStart={onDown}
              onTouchMove={onMove}
              onTouchEnd={onUp}
            />
          ) : (
            <div className="h-48 flex items-center justify-center gap-2 text-slate-400 text-xs">
              <div className="w-5 h-5 border-2 border-slate-300 border-t-transparent rounded-full animate-spin" />
              Loading image...
            </div>
          )}
        </div>

        {/* Preview */}
        {previewUrl && (
          <div className="px-4 py-3 border-t border-slate-100 flex flex-col items-center gap-1.5">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Crop Preview</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Crop preview"
              className="max-h-24 w-auto rounded-lg border border-slate-200 shadow"
              style={{ imageRendering: 'crisp-edges' }}
            />
          </div>
        )}

        {/* Action buttons */}
        <div className="px-4 py-3 grid grid-cols-3 gap-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="py-2.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePreview}
            className="py-2.5 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl cursor-pointer transition-colors"
          >
            👁 Preview
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer transition-colors active:scale-95"
          >
            ✂️ Use This
          </button>
        </div>
      </div>
    </div>
  );
}
