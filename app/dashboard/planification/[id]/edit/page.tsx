import PlanificationEditForm from '@/app/ui/planification/edit-form';
import Breadcrumbs from '@/app/ui/invoices/breadcrumbs';
import { fetchTrucks, fetchPlannedOrderById } from '@/app/lib/data';
import { notFound } from 'next/navigation';

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const id = params.id;

  const [trucks, plannedOrder] = await Promise.all([
    fetchTrucks(),
    fetchPlannedOrderById(id),
  ]);

  if (!plannedOrder) {
    notFound();
  }

  // Cast to any to bypass strict type check for now, as the shape matches but TS doesn't know it from the generic return
  const safePlannedOrder: any = plannedOrder;

  return (
    <main>
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Planification', href: '/dashboard/planification' },
          { label: 'Edit Planned Order', href: `/dashboard/planification/${id}/edit`, active: true },
        ]}
      />
      <div className="p-6">
        <PlanificationEditForm
          plannedOrder={safePlannedOrder}
          trucks={trucks}
        />
      </div>
    </main>
  );
}