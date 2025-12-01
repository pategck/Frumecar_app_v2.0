import Form from '@/app/ui/trucks/edit-form';
import Breadcrumbs from '@/app/ui/invoices/breadcrumbs';
import { fetchTruckById } from '@/app/lib/data';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Edit Truck',
};

export default async function Page(props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    const id = params.id;
    const truck = await fetchTruckById(id);

    if (!truck) {
        notFound();
    }

    return (
        <main>
            <Breadcrumbs
                breadcrumbs={[
                    { label: 'Trucks', href: '/dashboard/trucks' },
                    {
                        label: 'Edit Truck',
                        href: `/dashboard/trucks/${id}/edit`,
                        active: true,
                    },
                ]}
            />
            <Form truck={truck} />
        </main>
    );
}
