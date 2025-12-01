import { NextResponse } from 'next/server';
import { getOrdersByPlant } from '@/app/lib/actions';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const plantId = searchParams.get('plantId');
    if (!plantId) return NextResponse.json({ success: false, error: 'plantId is required' }, { status: 400 });

    const res = await getOrdersByPlant(plantId);
    if (!res.success) return NextResponse.json({ success: false, error: res.error }, { status: 500 });
    return NextResponse.json({ success: true, data: res.data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error?.message || 'Unknown error' }, { status: 500 });
  }
}
