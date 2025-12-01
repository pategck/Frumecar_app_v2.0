"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Truck } from '@/app/lib/definitions';
import { updatePlannedOrder, deletePlannedOrder } from '@/app/lib/actions';

type PlannedOrder = {
  id: string;
  order_id: string;
  order_number: string;
  volume: number; // Total volume of the order
  volume_remaining: number; // Remaining volume of the order
  planned_quantity: number;
  scheduled_date: string;
  scheduled_time: string;
  truck_id: string;
  truck_plate?: string;
};

export default function PlanificationEditForm({
  plannedOrder,
  trucks,
}: {
  plannedOrder: PlannedOrder;
  trucks: Truck[];
}) {
  const router = useRouter();
  const [plannedQuantity, setPlannedQuantity] = useState(plannedOrder.planned_quantity);
  const [scheduledDate, setScheduledDate] = useState(plannedOrder.scheduled_date);
  const [scheduledTime, setScheduledTime] = useState(plannedOrder.scheduled_time);
  const [selectedTruckId, setSelectedTruckId] = useState(plannedOrder.truck_id);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate volumes
  const totalVolume = plannedOrder.volume;
  // volume_remaining in DB stores the Total Planned Quantity across all planned orders
  const totalPlannedDB = plannedOrder.volume_remaining;
  // Quantity taken by OTHER planned orders (not this one)
  const plannedByOthers = totalPlannedDB - plannedOrder.planned_quantity;
  
  // The maximum value this input can take (Total Volume - What others took), capped at 10m3 per truck
  const maxInputLimit = Math.min(totalVolume - plannedByOthers, 10);

  // Dynamic remaining: Total - (Others + Current Input)
  // This shows how much volume is left "unplanned" based on the user's current input
  const currentRemaining = Math.max(0, totalVolume - (plannedByOthers + Number(plannedQuantity)));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    setError(null);

    if (Number(plannedQuantity) > maxInputLimit) {
        setError(`Quantity exceeds max limit. Max available for this order: ${maxInputLimit} m³`);
        setIsPending(false);
        return;
    }

    const res = await updatePlannedOrder(
      plannedOrder.id,
      Number(plannedQuantity),
      scheduledDate,
      scheduledTime,
      selectedTruckId
    );

    if (res.success) {
      router.push('/dashboard/planification');
      router.refresh();
    } else {
      setError(res.error || 'Failed to update planned order');
      setIsPending(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this planned order?')) return;
    
    setIsPending(true);
    const res = await deletePlannedOrder(plannedOrder.id);
    
    if (res.success) {
      router.push('/dashboard/planification');
      router.refresh();
    } else {
      setError(res.error || 'Failed to delete planned order');
      setIsPending(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Edit Planned Order</h2>
        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
          {plannedOrder.order_number}
        </span>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Read-only Info */}
          <div className="col-span-2 p-4 bg-gray-50 rounded-xl border border-gray-100 flex justify-between items-center">
            <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Total Order Volume</label>
                <div className="text-lg font-medium text-gray-900">{plannedOrder.volume} m³</div>
            </div>
            <div className="text-right">
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Remaining Available</label>
                <div className="text-lg font-medium text-blue-600">{currentRemaining.toFixed(2)} m³</div>
            </div>
          </div>

          {/* Planned Quantity */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Planned Quantity (m³)</label>
            <input
              type="number"
              step="0.01"
              min="0.1"
              max={maxInputLimit}
              value={plannedQuantity}
              onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val > maxInputLimit) {
                      setPlannedQuantity(maxInputLimit);
                  } else {
                      setPlannedQuantity(val);
                  }
              }}
              className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Max allowed for this order: {maxInputLimit} m³</p>
          </div>

          {/* Truck */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Truck</label>
            <select
              value={selectedTruckId}
              onChange={(e) => setSelectedTruckId(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white"
              required
            >
              <option value="">Select a truck</option>
              {trucks.map((truck) => (
                <option key={truck.id} value={truck.id}>
                  {truck.plate}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              required
            />
          </div>

          {/* Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
            <input
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-gray-100 mt-6">
          <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            className="px-6 py-2.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-xl font-medium transition-colors disabled:opacity-50"
          >
            {isPending ? 'Processing...' : 'Delete Order'}
          </button>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2.5 text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-6 py-2.5 text-white bg-blue-600 hover:bg-blue-700 rounded-xl font-medium shadow-sm shadow-blue-200 transition-all disabled:opacity-50"
            >
              {isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
