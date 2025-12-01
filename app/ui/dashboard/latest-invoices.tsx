import { ArrowPathIcon } from '@heroicons/react/24/outline';
import clsx from 'clsx';
import { fetchLatestOrders } from '@/app/lib/data';

export default async function LatestOrders() {
  const latestOrders = await fetchLatestOrders();
  
  return (
    <div className="flex w-full flex-col rounded-xl bg-gray-50 p-4 shadow-lg md:col-span-4">
      <h2 className={`mb-4 text-xl md:text-2xl`}>
        Latest Orders
      </h2>
      <div className="flex grow flex-col justify-between rounded-xl bg-gray-50 p-4">
        <div className="bg-white px-6">
          {latestOrders.map((order, i) => {
            return (
              <div
                key={order.order_id}
                className={clsx(
                  'flex flex-row items-center justify-between py-4',
                  {
                    'border-t': i !== 0,
                  },
                )}
              >
                <div className="flex items-center">
                  <div className="min-w-0">
                    <p className="truncate text-lg font-bold md:text-lg">
                      {order.order_number}
                    </p>
                    <p className="truncate text-sm font-semibold md:text-base">
                      {order.customer_name}
                    </p>
                    <p className="hidden text-sm text-gray-500 sm:block">
                      {order.project_name}
                    </p>
                  </div>
                </div>
                <p
                  className={`truncate text-green-500 text-sm font-medium md:text-base`}
                >
                  ${order.amount}
                </p>
              </div>
            );
          })}
        </div>
        <div className="flex items-center pb-2 pt-6">
          <ArrowPathIcon className="h-5 w-5 text-gray-500" />
          <h3 className="ml-2 text-sm text-gray-500 ">Updated just now</h3>
        </div>
      </div>
    </div>
  );
}
