import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseClient';
import { checkAdminSession } from '@/lib/auth';
import { mockDb } from '@/lib/mockDb';

function getISTDateTime() {
  const utcDate = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(utcDate.getTime() + istOffset);
  
  const dateStr = istDate.toISOString().slice(0, 10);
  const hours = String(istDate.getUTCHours()).padStart(2, '0');
  const minutes = String(istDate.getUTCMinutes()).padStart(2, '0');
  const timeStr = `${hours}:${minutes}`;
  return { dateStr, timeStr };
}

function formatTime12h(timeStr: string): string {
  if (!timeStr) return '';
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);
  if (isNaN(hours) || isNaN(minutes)) return timeStr;
  
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  const displayMinutes = String(minutes).padStart(2, '0');
  
  return `${displayHours}:${displayMinutes} ${ampm}`;
}

// GET /api/orders?date=YYYY-MM-DD
export async function GET(request: Request) {
  try {
    const isAdmin = await checkAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get('date');
    const today = new Date().toISOString().split('T')[0];
    const targetDate = dateParam || today;

    // Handle Mock Mode
    if (mockDb.isMock) {
      mockDb.cleanupOrders();
      return NextResponse.json(mockDb.getOrders(targetDate));
    }

    const supabaseAdmin = getSupabaseAdmin();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const cleanupDateLimit = sevenDaysAgo.toISOString().split('T')[0];

    // Delete query runs silently in background
    const { error: cleanupError } = await supabaseAdmin
      .from('orders')
      .delete()
      .lt('date', cleanupDateLimit);

    if (cleanupError) {
      console.error('Failed to run fallback 7-day order cleanup:', cleanupError);
    }

    const { data: orders, error: fetchError } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('date', targetDate)
      .order('created_at', { ascending: false });

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    return NextResponse.json(orders);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST /api/orders
export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    
    const student_name = formData.get('student_name') as string | null;
    const room_no = formData.get('room_no') as string | null;
    const meal = formData.get('meal') as string | null;
    const choice = formData.get('choice') as string | null;
    const date = formData.get('date') as string | null;
    const bypass = formData.get('bypass') as string | null; // 'true' or 'false'
    const file = formData.get('file') as File | null;

    // Validate fields
    if (!student_name || !room_no || !meal || !choice || !date) {
      return NextResponse.json({ error: 'Missing required order fields' }, { status: 400 });
    }

    if (meal !== 'lunch' && meal !== 'dinner') {
      return NextResponse.json({ error: 'Meal must be lunch or dinner' }, { status: 400 });
    }

    if (choice !== 'veg' && choice !== 'nonveg') {
      return NextResponse.json({ error: 'Choice must be veg or nonveg' }, { status: 400 });
    }

    // Cut-off time validation
    let menuData = null;
    if (mockDb.isMock) {
      menuData = mockDb.getMenu(date);
    } else {
      const supabaseAdmin = getSupabaseAdmin();
      const { data } = await supabaseAdmin
        .from('menu')
        .select('*')
        .eq('date', date)
        .maybeSingle();
      menuData = data;
    }

    if (menuData) {
      const { dateStr: currentLocalDate, timeStr: currentLocalTime } = getISTDateTime();
      
      const isToday = date === currentLocalDate;
      const isPast = date < currentLocalDate;
      
      if (isPast) {
        return NextResponse.json({ error: 'Order date has already passed.' }, { status: 400 });
      }
      
      if (isToday) {
        const cutoffTime = meal === 'lunch' 
          ? (menuData.lunch_cutoff || '11:00') 
          : (menuData.dinner_cutoff || '18:00');
          
        if (currentLocalTime > cutoffTime) {
          const formattedCutoff = formatTime12h(cutoffTime);
          return NextResponse.json({ 
            error: `Order placement closed. Cut-off time for ${meal} was ${formattedCutoff}.` 
          }, { status: 400 });
        }
      }
    }

    // Handle Mock Mode
    if (mockDb.isMock) {
      if (bypass !== 'true') {
        const hasOrder = mockDb.hasOrder(student_name, room_no, meal, date);
        if (hasOrder) {
          return NextResponse.json({ duplicate: true }, { status: 200 });
        }
      }

      // Convert file upload to base64 for interactive preview
      let mockScreenshotUrl = 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=500&q=80';
      if (file) {
        const bytes = await file.arrayBuffer();
        const base64 = Buffer.from(bytes).toString('base64');
        mockScreenshotUrl = `data:${file.type};base64,${base64}`;
      }

      const newOrder = mockDb.createOrder({
        date,
        meal,
        choice,
        student_name: student_name.trim(),
        room_no: room_no.trim(),
        screenshot_url: mockScreenshotUrl,
      });

      return NextResponse.json({ success: true, order: newOrder });
    }

    const supabaseAdmin = getSupabaseAdmin();

    // 1. Soft duplicate check
    if (bypass !== 'true') {
      const { data: existingOrders, error: checkError } = await supabaseAdmin
        .from('orders')
        .select('id')
        .eq('student_name', student_name.trim())
        .eq('room_no', room_no.trim())
        .eq('meal', meal)
        .eq('date', date)
        .limit(1);

      if (checkError) {
        return NextResponse.json({ error: checkError.message }, { status: 500 });
      }

      if (existingOrders && existingOrders.length > 0) {
        return NextResponse.json({ duplicate: true }, { status: 200 });
      }
    }

    // 2. Upload file to storage
    if (!file) {
      return NextResponse.json({ error: 'Payment screenshot is required' }, { status: 400 });
    }

    const fileExt = file.name.split('.').pop() || 'png';
    const fileName = `screenshot_${Date.now()}_${Math.floor(Math.random() * 1000)}.${fileExt}`;
    const filePath = `screenshots/${date}/${fileName}`;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const { error: uploadError } = await supabaseAdmin.storage
      .from('uploads')
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json({ error: `File upload failed: ${uploadError.message}` }, { status: 500 });
    }

    const { data: { publicUrl } } = supabaseAdmin.storage
      .from('uploads')
      .getPublicUrl(filePath);

    // 3. Insert order record
    const { data: newOrder, error: insertError } = await supabaseAdmin
      .from('orders')
      .insert({
        date,
        meal,
        choice,
        student_name: student_name.trim(),
        room_no: room_no.trim(),
        screenshot_url: publicUrl,
        verified: false,
      })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, order: newOrder });
  } catch (error: any) {
    console.error('Order creation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
