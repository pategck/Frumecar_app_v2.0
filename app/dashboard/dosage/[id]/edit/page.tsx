import PlanificationEditForm from '@/app/ui/dosage/edit-form';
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

  // Cast to any to bypass strict type check for now
  const safePlannedOrder: any = plannedOrder;

  return (
    <main>
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Dosage', href: '/dashboard/dosage' },
          { label: 'Edit Dosage Order', href: `/dashboard/dosage/${id}/edit`, active: true },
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
