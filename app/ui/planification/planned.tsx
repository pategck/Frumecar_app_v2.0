import { fetchTrucks } from '@/app/lib/data';
import PlannedTableClient from '@/app/ui/planification/planned-client';

// Function to generate a deterministic color based on truck ID (same color for same truck always)
function getColorForTruck(truckId: string): string {
  const colors = [
    'bg-green-500',
    'bg-blue-500',
    'bg-yellow-500',
    'bg-red-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-cyan-500'
  ];
  
  // Use a simple hash of the truck ID to get a consistent color index
  let hash = 0;
  for (let i = 0; i < truckId.length; i++) {
    hash = ((hash << 5) - hash) + truckId.charCodeAt(i);
    hash = hash & hash; // Convert to 32-bit integer
  }
  
  return colors[Math.abs(hash) % colors.length];
}

export default async function PlannedTable({ 
  plannedOrders, 
  initialPlantId, 
  initialDate,
  plants
}: { 
  plannedOrders: any[], 
  initialPlantId: string, 
  initialDate: string,
  plants: any[]
}) {
  // Fetch trucks from database
  const dbTrucks = await fetchTrucks();
  
  // Enrich trucks with random colors
  const trucks = dbTrucks.map((truck) => ({
    id: truck.plate, // Use license_plate as the display ID
    dbId: truck.id,
    color: getColorForTruck(truck.id),
  }));

  // Sanitize orders for client component (dates to strings)
  const sanitizedOrders = plannedOrders.map(order => ({
    ...order,
    scheduled_date: order.scheduled_date instanceof Date ? order.scheduled_date.toISOString().split('T')[0] : String(order.scheduled_date),
    scheduled_time: String(order.scheduled_time),
    volume: Number(order.volume),
    planned_quantity: Number(order.planned_quantity)
  }));

  return <PlannedTableClient trucks={trucks} plannedOrders={sanitizedOrders} initialPlantId={initialPlantId} initialDate={initialDate} plants={plants} />;
}
