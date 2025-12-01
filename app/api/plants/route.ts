import { NextResponse } from 'next/server';
import { getPlants } from '@/app/lib/actions';

export async function GET(request: Request) {
  try {
    const res = await getPlants();
    if (!res.success) return NextResponse.json({ success: false, error: res.error }, { status: 500 });
    return NextResponse.json({ success: true, data: res.data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error?.message || 'Unknown error' }, { status: 500 });
  }
}
