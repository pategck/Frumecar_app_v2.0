import { CheckIcon, ClockIcon, XMarkIcon, TruckIcon, CheckCircleIcon, CalendarIcon } from '@heroicons/react/24/outline';
import clsx from 'clsx';

export default function InvoiceStatus({ status }: { status: string }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2 py-1 text-xs',
        {
          'bg-yellow-400 text-gray': status === 'pending',
          'bg-blue-500 text-white': status === 'paid',
          'bg-gray-100 text-gray-600': status === 'cancelled',
          'bg-red-500 text-white': status === 'in transit',
          'bg-green-500 text-white': status === 'delivered',
          'bg-purple-500 text-white': status === 'planned',
        },
      )}
    >
      {status === 'pending' ? (
        <>
          Pending
          <ClockIcon className="ml-1 w-4 text-gray-500" />
        </>
      ) : null}
      {status === 'paid' ? (
        <>
          Paid
          <CheckIcon className="ml-1 w-4 text-white" />
        </>
      ) : null}
      {status === 'cancelled' ? (
        <>
          Cancelled
          <XMarkIcon className="ml-1 w-4 text-gray-500" />
        </>
      ) : null}
      {status === 'in transit' ? (
        <>
          In Transit
          <TruckIcon className="ml-1 w-4 text-white" />
        </>
      ) : null}
      {status === 'delivered' ? (
        <>
          Delivered
          <CheckCircleIcon className="ml-1 w-4 text-white" />
        </>
      ) : null}
      {status === 'planned' ? (
        <>
          Planned
          <CalendarIcon className="ml-1 w-4 text-white" />
        </>
      ) : null}
    </span>
  );
}
