import LatestOrders from '@/app/ui/dashboard/latest-invoices';
import RevenueChart from '@/app/ui/dashboard/revenue-chart';
import { Suspense } from 'react';
import { RevenueChartSkeleton, LatestInvoicesSkeleton, CardSkeleton } from '@/app/ui/skeletons';
import CardWrapper from '@/app/ui/dashboard/cards';

export default async function Page() {
    return (
        <main>
            <h1 className={`mb-4 text-xl md:text-2xl`}>
                Dashboard
            </h1>
            
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-4 lg:grid-cols-8">
                <Suspense fallback={<RevenueChartSkeleton />}>
                    <RevenueChart/>
                </Suspense>
                <Suspense fallback={<LatestInvoicesSkeleton />}>
                    <LatestOrders />
                </Suspense>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <Suspense fallback={<CardSkeleton />}>
                    <CardWrapper />
                </Suspense>
            </div>
        </main>
    );
}

// export default async function Page() {
//     return (
//         <main>
//             <h1 className={`mb-4 text-xl md:text-2xl`}>
//                 Dashboard
//             </h1>
//             <p className="text-gray-400">Dashboard is under construction.</p>
//         </main>
//     );
// }