import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseClient';
import { checkAdminSession } from '@/lib/auth';
import { mockDb } from '@/lib/mockDb';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get('date');
    const today = new Date().toISOString().split('T')[0];
    const date = dateParam || today;

    if (mockDb.isMock) {
      return NextResponse.json(mockDb.getMenu(date));
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('menu')
      .select('*')
      .eq('date', date)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data || null);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    // 1. Verify admin session
    const isAdmin = await checkAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parse payload
    const { date, lunch_veg, lunch_nonveg, dinner_veg, dinner_nonveg, price, lunch_cutoff, dinner_cutoff } = await request.json();

    if (!date) {
      return NextResponse.json({ error: 'Date is required' }, { status: 400 });
    }

    // Handle Mock Mode
    if (mockDb.isMock) {
      const updatedMenu = mockDb.upsertMenu({
        date,
        lunch_veg,
        lunch_nonveg,
        dinner_veg,
        dinner_nonveg,
        price,
        lunch_cutoff,
        dinner_cutoff,
      });
      return NextResponse.json(updatedMenu);
    }

    const supabaseAdmin = getSupabaseAdmin();

    const { data, error } = await supabaseAdmin
      .from('menu')
      .upsert({
        date,
        lunch_veg: lunch_veg ?? '',
        lunch_nonveg: lunch_nonveg ?? '',
        dinner_veg: dinner_veg ?? '',
        dinner_nonveg: dinner_nonveg ?? '',
        price: price !== undefined && price !== null ? Number(price) : 70,
        lunch_cutoff: lunch_cutoff ?? '11:00',
        dinner_cutoff: dinner_cutoff ?? '18:00',
      }, { onConflict: 'date' })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Menu POST error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
