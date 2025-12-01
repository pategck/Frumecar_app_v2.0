import { NextResponse } from 'next/server';
import { createPlannedOrder, getPlannedOrdersByPlant } from '@/app/lib/actions';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const plantId = searchParams.get('plantId');
    if (!plantId) return NextResponse.json({ success: false, error: 'plantId is required' }, { status: 400 });

    const res = await getPlannedOrdersByPlant(plantId);
    if (!res.success) return NextResponse.json({ success: false, error: res.error }, { status: 500 });
    return NextResponse.json({ success: true, data: res.data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error?.message || 'Unknown error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { order_id, planned_quantity, scheduled_date, scheduled_time, truck_id, plant_id } = body;
    const parsedQuantity = Number(planned_quantity);
    const res = await createPlannedOrder({ order_id, planned_quantity: parsedQuantity, scheduled_date, scheduled_time, truck_id, plant_id });
    if (!res.success) return NextResponse.json({ success: false, error: res.error }, { status: 400 });
    return NextResponse.json({ success: true, data: res });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error?.message || 'Unknown error' }, { status: 500 });
  }
}
