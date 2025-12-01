import Form from '@/app/ui/invoices/edit-form';
import Breadcrumbs from '@/app/ui/invoices/breadcrumbs';
import { fetchCustomers, fetchOrderById } from '@/app/lib/data';
 
export default async function Page(props: { params: Promise <{ id: string }> }) {
    const params = await props.params;
    const id = params.id
    const [order, customers] = await Promise.all([
    fetchOrderById(id),
    fetchCustomers(),
  ]);
  
  if (!order) {
    return (
      <main>
        <Breadcrumbs
          breadcrumbs={[
            { label: 'Orders', href: '/dashboard/orders' },
            {
              label: 'Edit Order',
              href: `/dashboard/orders/${id}/edit`,
              active: true,
            },
          ]}
        />
        <div className="p-4 text-red-600">Error: No se encontró la orden con ID {id}. Por favor intenta de nuevo.</div>
      </main>
    );
  }
  
  return (
    <main>
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Orders', href: '/dashboard/orders' },
          {
            label: 'Edit Order',
            href: `/dashboard/orders/${id}/edit`,
            active: true,
          },
        ]}
      />
      <Form order={order} customers={customers} />
    </main>
  );
}