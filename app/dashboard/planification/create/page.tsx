import PlanificationCreateForm from '@/app/ui/planification/create-form';
import Breadcrumbs from '@/app/ui/invoices/breadcrumbs';
 
export default async function Page() {
//   const customers = await fetchCustomers();
 
  return (
    <main>
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Planification', href: '/dashboard/planification' },
          {
            label: 'Planificate Order',
            href: '/dashboard/planification/create',
            active: true,
          },
        ]}
      />
        <PlanificationCreateForm />
    </main>
  );
}