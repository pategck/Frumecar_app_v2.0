"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plant, Order, Truck } from '@/app/lib/definitions';
import { getTrucks, getOrdersByPlant, createPlannedOrder, getPlannedOrdersByPlant } from '@/app/lib/actions';

  export default function PlanificationCreateForm() {
    const router = useRouter();
    const [plants, setPlants] = useState<Plant[]>([]);
    const [selectedPlantId, setSelectedPlantId] = useState<string>('');
    const [orders, setOrders] = useState<Order[]>([]);
    const [selectedOrderId, setSelectedOrderId] = useState<string>('');
    const [orderData, setOrderData] = useState<Order | null>(null);
    const [plannedQuantity, setPlannedQuantity] = useState<string>('');
    const [trucks, setTrucks] = useState<Truck[]>([]);
    const [truckPlate, setTruckPlate] = useState<string>('');
    const [selectedTruckId, setSelectedTruckId] = useState<string>('');
    const [scheduledDate, setScheduledDate] = useState<string>('');
    const [scheduledTime, setScheduledTime] = useState<string>('');
    const [plannedOrders, setPlannedOrders] = useState<any[]>([]);
    const mapRef = useRef<HTMLDivElement | null>(null);

    function formatDateValue(v: any) {
      if (!v) return '';
      if (v instanceof Date) return v.toLocaleDateString();
      // Postgres driver may return string or Date; ensure string
      try {
        const d = new Date(v);
        if (!isNaN(d.getTime())) return d.toLocaleDateString();
      } catch (e) {
        // ignore
      }
      return String(v);
    }

    function formatTimeValue(v: any) {
      if (!v) return '';
      if (v instanceof Date) return v.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      // If it's a string like '13:00:00' or '13:00', simplify
      if (typeof v === 'string') {
        const t = v.split('T').pop() || v;
        const parts = t.split(':');
        if (parts.length >= 2) return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
        return v;
      }
      return String(v);
    }

    function normalizePlannedRows(rows: any[]) {
      return (rows || []).map((r: any) => ({
        ...r,
        scheduled_date: formatDateValue(r.scheduled_date),
        scheduled_time: formatTimeValue(r.scheduled_time),
      }));
    }

    // Load trucks using server action
    useEffect(() => {
      getTrucks()
        .then((res: any) => {
          if (res && res.success && res.data) setTrucks(res.data as Truck[]);
        })
        .catch(() => {});
    }, []);

    // Load plants (dynamic import to match invoices pattern)
    useEffect(() => {
      import('@/app/lib/actions')
        .then(({ getPlants }) => {
          getPlants().then((res: any) => {
            if (res && res.success && res.data) setPlants(res.data as Plant[]);
          }).catch(() => {});
        })
        .catch(() => {});
    }, []);

    // Load orders when plant changes
    useEffect(() => {
      if (!selectedPlantId) {
        setOrders([]);
        setSelectedOrderId('');
        setOrderData(null);
        setPlannedOrders([]);
        return;
      }

      getOrdersByPlant(selectedPlantId)
        .then((res: any) => {
          if (res && res.success && res.data) setOrders(res.data as Order[]);
        })
        .catch(() => setOrders([]));

      // also load planned orders for plant
      getPlannedOrdersByPlant(selectedPlantId)
        .then((res: any) => {
          if (res && res.success && res.data) setPlannedOrders(normalizePlannedRows(res.data || []));
        })
        .catch(() => setPlannedOrders([]));
    }, [selectedPlantId]);

    // When order selected, populate fields
    useEffect(() => {
      if (!selectedOrderId) {
        setOrderData(null);
        setPlannedQuantity('');
        setTruckPlate('');
        return;
      }
      const o = orders.find((x) => x.id === selectedOrderId) || null;
      setOrderData(o);
      // default planned quantity to empty so user can enter desired amount
      setPlannedQuantity('');
      setSelectedTruckId(o?.truck_id || '');
      setScheduledDate(o?.delivery_date || '');
      setScheduledTime(o?.delivery_time || '');
      if (o && o.truck_id) {
        const t = trucks.find((tx) => tx.id === o.truck_id);
        setTruckPlate(t ? (t as any).driver_name ? `${t.plate} — ${(t as any).driver_name}` : t.plate : o.truck_id);
      } else {
        setTruckPlate('');
      }
    }, [selectedOrderId, orders, trucks]);

    // Google Maps: render marker for selected order if coords exist
    useEffect(() => {
      if (!orderData) return;
      const lat = Number((orderData as any).latitude);
      const lng = Number((orderData as any).longitude);
      if (isNaN(lat) || isNaN(lng)) return;
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      if (!apiKey) return;

      function initMap() {
        if (!mapRef.current) return;
        const google = (window as any).google;
        if (!google || !google.maps) return;
        const map = new google.maps.Map(mapRef.current, {
          center: { lat, lng },
          zoom: 14,
          disableDefaultUI: true,
        });
        new google.maps.Marker({ position: { lat, lng }, map });
      }

      if (!(window as any).google || !(window as any).google.maps) {
        const script = document.getElementById('google-maps-script');
        if (!script) {
          const s = document.createElement('script');
          s.id = 'google-maps-script';
          s.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
          s.async = true;
          s.defer = true;
          s.onload = () => initMap();
          document.head.appendChild(s);
        } else {
          script.addEventListener('load', () => initMap());
        }
      } else {
        initMap();
      }
    }, [orderData]);

    // Helper: refresh planned orders for current plant
    async function refreshPlanned() {
      if (!selectedPlantId) return;
      try {
        const res: any = await getPlannedOrdersByPlant(selectedPlantId);
        if (res && res.success && res.data) setPlannedOrders(normalizePlannedRows(res.data || []));
      } catch {
        // ignore
      }
    }

    return (
      <form className="flex flex-col md:flex-row gap-6 rounded-2xl bg-white p-6 shadow-xl">
        {/* Left: Map */}
        <div ref={mapRef} className="flex-1 min-w-[320px] h-80 bg-gray-100 rounded-2xl overflow-hidden border border-gray-200">
          {/* Google Map will render here */}
        </div>

        {/* Right: Form */}
        <div className="flex-1 bg-white rounded-2xl p-6 flex flex-col gap-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <select
              className="rounded-lg border border-gray-300 px-3 py-2 text-base focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition"
              value={selectedPlantId}
              onChange={(e) => setSelectedPlantId(e.target.value)}
            >
              <option value="">Selecciona planta</option>
              {plants.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <h2 className="text-2xl font-bold tracking-wide text-gray-700">PLANIFICATION</h2>
          </div>

          <div className="bg-gray-50 rounded-xl p-4 mb-2 border border-gray-200">
            <h3 className="font-bold text-lg mb-4 text-gray-700">Planned Charge</h3>
            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Order:</label>
                <select
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition"
                  value={selectedOrderId}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                  disabled={!orders.length}
                >
                  <option value="">Select order</option>
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>{o.order_number}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Type:</label>
                <input className="w-full rounded-lg border border-gray-200 px-3 py-2 bg-gray-100 text-base" value={(orderData as any)?.concrete_type ?? ''} readOnly />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Cantidad original (m3):</label>
                <input className="w-full rounded-lg border border-gray-200 px-3 py-2 bg-gray-100 text-base" type="number" value={orderData ? orderData.volume : ''} readOnly />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Cantidad planeada (m3):</label>
                <div className="flex items-center gap-3">
                  <input
                    className="flex-1 rounded-lg border border-blue-200 px-3 py-2 text-base focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition"
                    type="number"
                    min="0.01"
                    max={Math.min(10, Math.max(0, Number(orderData?.volume ?? 0) - Number((orderData as any)?.volume_remaining ?? 0)))}
                    step="0.01"
                    value={plannedQuantity}
                    onChange={(e) => {
                      const val = e.target.value;
                      const num = Number(val);
                      const remainingNum = Math.max(0, Number(orderData?.volume ?? 0) - Number((orderData as any)?.volume_remaining ?? 0));
                      if (val === '') {
                        setPlannedQuantity('');
                        return;
                      }
                      if (isNaN(num)) return;
                      if (num <= 0) return;
                      if (num > 10) return;
                      if (remainingNum > 0 && num > remainingNum) {
                        // clamp to remaining
                        setPlannedQuantity(String(remainingNum));
                        return;
                      }
                      setPlannedQuantity(val);
                    }}
                    disabled={!orderData}
                    placeholder="0.01 - 10.00"
                  />
                  <div className="text-sm text-gray-500">Restante: {Number(orderData?.volume ?? 0) - Number((orderData as any)?.volume_remaining ?? 0)} m3</div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Truck:</label>
                <select
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition"
                  value={selectedTruckId}
                  onChange={(e) => {
                    setSelectedTruckId(e.target.value);
                    const t = trucks.find((x) => x.id === e.target.value);
                    setTruckPlate(t ? ((t as any).driver_name ? `${t.plate} — ${(t as any).driver_name}` : t.plate) : '');
                  }}
                  disabled={!trucks.length}
                >
                  <option value="">Selecciona camión</option>
                  {trucks.map((t) => (
                    <option key={t.id} value={t.id}>{t.plate}{(t as any).driver_name ? ` — ${(t as any).driver_name}` : ''}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Pump:</label>
                <input className="w-full rounded-lg border border-gray-200 px-3 py-2 bg-gray-100 text-base" value={orderData?.pump ? 'Sí' : 'No'} readOnly />
              </div>

              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Date:</label>
                  <input
                    type="date"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    disabled={!orderData}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Time:</label>
                  <input
                    type="time"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    disabled={!orderData}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-auto">
            <button
              type="button"
              onClick={() => {
                // limpiar formulario y volver a la sección de planification
                setSelectedPlantId('');
                setSelectedOrderId('');
                setOrderData(null);
                setPlannedQuantity('');
                setSelectedTruckId('');
                setTruckPlate('');
                setScheduledDate('');
                setScheduledTime('');
                setPlannedOrders([]);
                router.push('/dashboard/planification');
              }}
              className="flex-1 bg-red-500 hover:bg-red-400 text-white py-2 rounded-lg font-semibold transition cursor-pointer"
            >
              CANCEL
            </button>

            <button
              type="button"
              onClick={async () => {
                // Validate and create planned order; button is always clickable
                if (!orderData || !selectedPlantId) {
                  alert('Seleccione una orden y una planta');
                  return;
                }
                const qty = Number(plannedQuantity);
                if (!qty || isNaN(qty) || qty <= 0) {
                  alert('Ingrese una cantidad válida');
                  return;
                }
                // remaining = total volume - accumulated planned (volume_remaining holds accumulated planned)
                const remaining = Number(orderData?.volume ?? 0) - Number((orderData as any)?.volume_remaining ?? 0);
                if (qty > remaining) {
                  alert('La cantidad planeada excede el volumen restante');
                  return;
                }
                if (!selectedTruckId) {
                  alert('Seleccione un camión');
                  return;
                }

                try {
                  const body = {
                    order_id: orderData.id,
                    planned_quantity: qty,
                    scheduled_date: scheduledDate,
                    scheduled_time: scheduledTime,
                    truck_id: selectedTruckId,
                    plant_id: selectedPlantId,
                  };
                  const result: any = await createPlannedOrder(body as any);
                  if (!result || !result.success) {
                    // show details if present
                    const details = result?.details ? '\n' + JSON.stringify(result.details) : '';
                    alert((result?.error || 'Error creating planned order') + details);
                    return;
                  }
                  // Success: update accumulated planned (volume_remaining) and refresh list
                  setOrderData((prev) => {
                    if (!prev) return prev;
                    const prevAccum = Number((prev as any)?.volume_remaining ?? 0);
                    return { ...prev, volume_remaining: prevAccum + qty } as Order;
                  });
                  await refreshPlanned();
                  setPlannedQuantity('');
                  alert('Planned order created');
                } catch (err) {
                  alert('Error creating planned order');
                }
              }}
              className="flex-1 bg-green-500 hover:bg-green-400 text-white py-2 rounded-lg font-semibold transition cursor-pointer"
            >
              PLAN
            </button>
          </div>

          {/* Planned orders list */}
          <div className="mt-4 bg-gray-50 rounded-xl p-4 border border-gray-200">
            <h4 className="font-semibold mb-2">Planned Orders (Planta)</h4>
            {plannedOrders.length === 0 ? (
              <p className="text-sm text-gray-500">No planned orders</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600">
                    <th>Orden</th>
                    <th>Camión</th>
                    <th>Fecha</th>
                    <th>Hora</th>
                    <th>Cantidad</th>
                  </tr>
                </thead>
                <tbody>
                  {plannedOrders.map((p) => (
                    <tr key={p.id} className="border-t">
                      <td className="py-2">{p.order_number}</td>
                      <td className="py-2">{p.truck_plate}</td>
                      <td className="py-2">{p.scheduled_date}</td>
                      <td className="py-2">{p.scheduled_time}</td>
                      <td className="py-2">{p.planned_quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </form>
    );
  }
