'use client';

import { useState, useMemo } from 'react';
import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';

interface TruckWithColor {
  id: string;
  dbId: string;
  color: string;
}

interface PlannedOrder {
  id: string;
  order_id: string;
  order_number: string;
  volume: number;
  planned_quantity: number;
  scheduled_date: string;
  scheduled_time: string;
  truck_id: string;
  truck_plate?: string;
  status?: string;
}

interface PlannedTableClientProps {
  trucks: TruckWithColor[];
  plannedOrders: PlannedOrder[];
  initialPlantId: string;
  initialDate: string;
  plants: { id: string; name: string }[];
}

export default function PlannedTableClient({ trucks, plannedOrders, initialPlantId, initialDate, plants }: PlannedTableClientProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const hours = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`);

  const handleSearch = (term: string, type: 'plant' | 'date') => {
    const params = new URLSearchParams(searchParams);
    if (term) {
      params.set(type, term);
    } else {
      params.delete(type);
    }
    replace(`${pathname}?${params.toString()}`);
  };

  const ordersMap = useMemo(() => {
    const map: Record<string, Record<string, PlannedOrder>> = {};
    
    plannedOrders.forEach(order => {
        if (!order.scheduled_time) return;
        
        // Robust time parsing
        // Handles "9:00", "09:00", "9:00:00", "09:00:00"
        const timeStr = String(order.scheduled_time);
        const parts = timeStr.split(':');
        let hour = parseInt(parts[0], 10);
        
        if (isNaN(hour)) return;
        
        const timeKey = `${hour.toString().padStart(2, '0')}:00`; 
        
        if (!map[timeKey]) map[timeKey] = {};
        map[timeKey][order.truck_id] = order;
    });
    return map;
  }, [plannedOrders]);

  return (
    <div className="p-6 w-full h-full">
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-4 items-center">
          <select
            defaultValue={initialPlantId}
            onChange={(e) => handleSearch(e.target.value, 'plant')}
            className="border p-2 rounded-xl"
          >
            {plants.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <input
            type="date"
            defaultValue={initialDate}
            onChange={(e) => handleSearch(e.target.value, 'date')}
            className="border p-2 rounded-xl"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-auto rounded-2xl shadow-lg bg-white">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-3 border text-left">Hora</th>
              {trucks.map((truck) => (
              <th key={truck.dbId} className="p-3 border text-center">
                <div className="flex flex-col items-center">
                  <div className={`w-6 h-6 rounded-lg ${truck.color}`}></div>
                  <span className="text-xs mt-1">{truck.id}</span>
                </div>
              </th>
            ))}
            </tr>
          </thead>
          <tbody>
            {hours.map((hour) => (
              <tr key={hour}>
                <td className="p-3 border font-semibold bg-gray-50">{hour}</td>
                {trucks.map((truck) => {
                  const order = ordersMap[hour]?.[truck.dbId];
                  return (
                  <td key={truck.dbId} className="p-3 border h-20">
                    <div className="w-full h-full flex flex-col items-center justify-center text-xs text-gray-500">
                      {order ? (
                        order.status === 'dosed' ? (
                          <div className="flex flex-col items-center justify-center w-full h-full p-2 rounded-xl border transition-all duration-200 shadow-sm bg-green-100 border-green-200 cursor-default">
                              <span className="font-bold text-green-800">{order.order_number}</span>
                              <span className="text-xs font-medium text-green-600 mb-1">{order.scheduled_time.substring(0, 5)}</span>
                              <div className="px-2 py-0.5 rounded-full bg-green-200 text-xs text-green-700 font-medium">
                                {order.planned_quantity} / {order.volume} m³
                              </div>
                          </div>
                        ) : (
                          <Link 
                            href={`/dashboard/dosage/${order.id}/edit`}
                            className="flex flex-col items-center justify-center w-full h-full p-2 rounded-xl border transition-all duration-200 shadow-sm hover:shadow-md bg-white/80 backdrop-blur-sm border-gray-200 hover:border-blue-300 hover:bg-blue-50 group cursor-pointer"
                          >
                              <span className="font-bold text-gray-800 group-hover:text-blue-700 transition-colors">{order.order_number}</span>
                              <span className="text-xs font-medium text-gray-500 mb-1 group-hover:text-blue-600">{order.scheduled_time.substring(0, 5)}</span>
                              <div className="px-2 py-0.5 rounded-full bg-gray-100 text-xs text-gray-600 font-medium group-hover:bg-blue-100 group-hover:text-blue-700 transition-colors">
                                {order.planned_quantity} / {order.volume} m³
                              </div>
                          </Link>
                        )
                      ) : (
                          <>
                            <div className={`w-5 h-5 rounded mb-1`}></div>
                            —
                          </>
                      )}
                    </div>
                  </td>
                )})}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
