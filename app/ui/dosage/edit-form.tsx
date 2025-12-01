"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Truck } from '@/app/lib/definitions';
import { updatePlannedOrder, deletePlannedOrder, markAsDosed } from '@/app/lib/actions';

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

  const handleDose = async () => {
    setIsPending(true);
    setError(null);

    // Then mark as dosed
    const res = await markAsDosed(plannedOrder.id);
    
    if (res.success) {
      router.push('/dashboard/dosage');
      router.refresh();
    } else {
      setError(res.error || 'Failed to mark as dosed');
      setIsPending(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Dosage Order</h2>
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
              readOnly
              className="w-full p-3 border border-gray-200 rounded-xl bg-gray-100 text-gray-500 cursor-not-allowed"
            />
            <p className="text-xs text-gray-500 mt-1">Max allowed for this order: {maxInputLimit} m³</p>
          </div>

          {/* Truck */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Truck</label>
            <select
              value={selectedTruckId}
              disabled
              className="w-full p-3 border border-gray-200 rounded-xl bg-gray-100 text-gray-500 cursor-not-allowed"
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
              readOnly
              className="w-full p-3 border border-gray-200 rounded-xl bg-gray-100 text-gray-500 cursor-not-allowed"
            />
          </div>

          {/* Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
            <input
              type="time"
              value={scheduledTime}
              readOnly
              className="w-full p-3 border border-gray-200 rounded-xl bg-gray-100 text-gray-500 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="flex items-center justify-end pt-6 border-t border-gray-100 mt-6">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2.5 text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDose}
              disabled={isPending}
              className="px-6 py-2.5 text-white bg-green-600 hover:bg-green-700 rounded-xl font-medium shadow-sm shadow-green-200 transition-all disabled:opacity-50"
            >
              {isPending ? 'Processing...' : 'Dose'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
