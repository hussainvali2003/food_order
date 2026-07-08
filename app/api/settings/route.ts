import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseClient';
import { checkAdminSession } from '@/lib/auth';
import { mockDb } from '@/lib/mockDb';

export async function GET() {
  try {
    if (mockDb.isMock) {
      return NextResponse.json(mockDb.getSettings());
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('settings')
      .select('qr_code_url')
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data || { qr_code_url: null });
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

    // 2. Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Handle Mock Mode
    if (mockDb.isMock) {
      const bytes = await file.arrayBuffer();
      const base64 = Buffer.from(bytes).toString('base64');
      const dataUrl = `data:${file.type};base64,${base64}`;
      mockDb.updateSettings(dataUrl);
      return NextResponse.json({ qr_code_url: dataUrl });
    }

    // 3. Upload to Supabase Storage
    const supabaseAdmin = getSupabaseAdmin();
    const fileExt = file.name.split('.').pop() || 'png';
    const fileName = `qrcode_${Date.now()}.${fileExt}`;
    const filePath = `settings/${fileName}`;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const { error: uploadError } = await supabaseAdmin.storage
      .from('uploads')
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json({ error: `Upload error: ${uploadError.message}` }, { status: 500 });
    }

    const { data: { publicUrl } } = supabaseAdmin.storage
      .from('uploads')
      .getPublicUrl(filePath);

    const { data: settingsData, error: settingsError } = await supabaseAdmin
      .from('settings')
      .select('id')
      .maybeSingle();

    if (settingsError) {
      return NextResponse.json({ error: settingsError.message }, { status: 500 });
    }

    let updateError;
    if (settingsData) {
      const { error } = await supabaseAdmin
        .from('settings')
        .update({ qr_code_url: publicUrl })
        .eq('id', settingsData.id);
      updateError = error;
    } else {
      const { error } = await supabaseAdmin
        .from('settings')
        .insert({ qr_code_url: publicUrl });
      updateError = error;
    }

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ qr_code_url: publicUrl });
  } catch (error: any) {
    console.error('Settings POST error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
