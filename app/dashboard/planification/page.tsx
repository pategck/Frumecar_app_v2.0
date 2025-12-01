import PlannedTable from '@/app/ui/planification/planned';
import { fetchPlannedOrdersByPlantTruckDateAndTime, fetchPlants } from '@/app/lib/data';

export default async function Page(props: {
    searchParams?: Promise<{
        plant?: string;
        date?: string;
    }>;
}) {
    const searchParams = await props.searchParams;
    const plants = await fetchPlants();
    const defaultPlantId = plants.length > 0 ? plants[0].id : '';
    const plantId = searchParams?.plant || defaultPlantId; 
    const date = searchParams?.date || new Date().toISOString().split('T')[0]; // Default today

    const plannedOrders = plantId ? await fetchPlannedOrdersByPlantTruckDateAndTime(plantId, date) : [];

    return (
        <main>
            <h1 className={`mb-4 text-xl md:text-2xl`}>
                Planification
            </h1>
            <PlannedTable 
                plannedOrders={plannedOrders} 
                initialPlantId={plantId}
                initialDate={date}
                plants={plants}
            />
        </main>
    );
}