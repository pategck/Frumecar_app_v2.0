import {
  BanknotesIcon,
  ClockIcon,
  UserGroupIcon,
  InboxIcon,
  XCircleIcon,
  TruckIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { fetchCardData } from '@/app/lib/data';

const iconMap = {
  collected: BanknotesIcon,
  customers: UserGroupIcon,
  pending: ClockIcon,
  invoices: InboxIcon,
  cancelled: XCircleIcon,
  in_transit: TruckIcon,
  delivered: CheckCircleIcon,
};

export default async function CardWrapper() {
  const {
    numberOfCustomers,
    numberOfOrders,
    totalPaidOrders,
    totalPendingOrders,
    totalCancelledOrders,
    totalInTransitOrders,
    totalDeliveredOrders,
  } = await fetchCardData();

  return (
    <>
      <Card title="Collected" value={totalPaidOrders} type="collected" />
      <Card title="Pending" value={totalPendingOrders} type="pending" />
      <Card title="Total Orders" value={numberOfOrders} type="invoices" />
      <Card title="Cancelled" value={totalCancelledOrders} type="cancelled" />
      <Card title="In Transit" value={totalInTransitOrders} type="in_transit" />
      <Card title="Delivered" value={totalDeliveredOrders} type="delivered" />
      <Card
      title="Total Customers"
      value={numberOfCustomers}
      type="customers"
      />
    </>
  );
}

export function Card({
  title,
  value,
  type,
}: {
  title: string;
  value: number | string;
  type: 'invoices' | 'customers' | 'pending' | 'collected' | 'cancelled' | 'in_transit' | 'delivered';
}) {
  const Icon = iconMap[type];

  return (
    <div className="rounded-xl bg-gray-50 p-2 shadow-lg">
      <div className="flex p-4">
        {Icon ? <Icon className="h-5 w-5 text-gray-700" /> : null}
        <h3 className="ml-2 text-sm font-medium">{title}</h3>
      </div>
      <p
        className={`truncate rounded-xl bg-white px-4 py-8 text-center text-2xl`}
      >
        {value}
      </p>
    </div>
  );
}
