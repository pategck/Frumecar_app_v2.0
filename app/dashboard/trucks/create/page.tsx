import Form from '@/app/ui/trucks/create-form';
import Breadcrumbs from '@/app/ui/invoices/breadcrumbs';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Create Truck',
};

export default async function Page() {
  return (
    <main>
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Trucks', href: '/dashboard/trucks' },
          {
            label: 'Create Truck',
            href: '/dashboard/trucks/create',
            active: true,
          },
        ]}
      />
      <Form />
    </main>
  );
}
