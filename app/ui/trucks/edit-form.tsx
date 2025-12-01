'use client';

import { useActionState } from 'react';
import { updateTruck, TruckState } from '@/app/lib/actions';
import { Truck } from '@/app/lib/definitions';
import Link from 'next/link';
import {
  UserCircleIcon,
  PhoneIcon,
  EnvelopeIcon,
  IdentificationIcon,
  TruckIcon,
  HashtagIcon,
} from '@heroicons/react/24/outline';
import { Button } from '@/app/ui/button';

export default function EditTruckForm({ truck }: { truck: Truck }) {
  const initialState: TruckState = { message: null, errors: {} };
  const updateTruckWithId = updateTruck.bind(null, truck.id);
  const [state, formAction] = useActionState(updateTruckWithId, initialState);

  return (
    <form action={formAction}>
      <div className="rounded-md bg-gray-50 p-4 md:p-6 shadow-lg border border-gray-50">
        
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Truck Information Section */}
          <div className="md:col-span-2">
             <h2 className="mb-4 text-lg font-semibold text-gray-900">Truck Information</h2>
          </div>

          {/* Plate */}
          <div className="mb-4">
            <label htmlFor="plate" className="mb-2 block text-sm font-medium">
              Plate
            </label>
            <div className="relative mt-2 rounded-md">
              <div className="relative">
                <input
                  id="plate"
                  name="plate"
                  type="text"
                  defaultValue={truck.plate}
                  placeholder="Enter truck plate"
                  className="peer block w-full rounded-md border border-gray-200 py-2 pl-10 text-sm outline-2 placeholder:text-gray-500 focus:border-blue-500 focus:ring-blue-500"
                  aria-describedby="plate-error"
                />
                <HashtagIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-blue-500" />
              </div>
            </div>
            <div id="plate-error" aria-live="polite" aria-atomic="true">
              {state.errors?.plate &&
                state.errors.plate.map((error: string) => (
                  <p key={error} className="mt-2 text-sm text-red-500">
                    {error}
                  </p>
                ))}
            </div>
          </div>

          {/* Capacity */}
          <div className="mb-4">
            <label htmlFor="capacity" className="mb-2 block text-sm font-medium">
              Capacity (m³)
            </label>
            <div className="relative mt-2 rounded-md">
              <div className="relative">
                <input
                  id="capacity"
                  name="capacity"
                  type="number"
                  step="0.1"
                  max="10"
                  defaultValue={truck.capacity}
                  placeholder="Enter capacity"
                  className="peer block w-full rounded-md border border-gray-200 py-2 pl-10 text-sm outline-2 placeholder:text-gray-500 focus:border-blue-500 focus:ring-blue-500"
                  aria-describedby="capacity-error"
                />
                <TruckIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-blue-500" />
              </div>
            </div>
            <div id="capacity-error" aria-live="polite" aria-atomic="true">
              {state.errors?.capacity &&
                state.errors.capacity.map((error: string) => (
                  <p key={error} className="mt-2 text-sm text-red-500">
                    {error}
                  </p>
                ))}
            </div>
          </div>

          {/* Driver Information Section */}
          <div className="md:col-span-2 mt-4 border-t pt-4">
             <h2 className="mb-4 text-lg font-semibold text-gray-900">Driver Information</h2>
          </div>

          {/* Driver Name */}
          <div className="mb-4">
            <label htmlFor="driver_name" className="mb-2 block text-sm font-medium">
              Driver Name
            </label>
            <div className="relative mt-2 rounded-md">
              <div className="relative">
                <input
                  id="driver_name"
                  name="driver_name"
                  type="text"
                  defaultValue={truck.driver_name}
                  placeholder="Enter driver name"
                  className="peer block w-full rounded-md border border-gray-200 py-2 pl-10 text-sm outline-2 placeholder:text-gray-500 focus:border-blue-500 focus:ring-blue-500"
                  aria-describedby="driver_name-error"
                />
                <UserCircleIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-blue-500" />
              </div>
            </div>
            <div id="driver_name-error" aria-live="polite" aria-atomic="true">
              {state.errors?.driver_name &&
                state.errors.driver_name.map((error: string) => (
                  <p key={error} className="mt-2 text-sm text-red-500">
                    {error}
                  </p>
                ))}
            </div>
          </div>

          {/* Driver Phone */}
          <div className="mb-4">
            <label htmlFor="driver_phone" className="mb-2 block text-sm font-medium">
              Driver Phone
            </label>
            <div className="relative mt-2 rounded-md">
              <div className="relative">
                <input
                  id="driver_phone"
                  name="driver_phone"
                  type="text"
                  defaultValue={truck.driver_phone}
                  placeholder="Enter driver phone"
                  className="peer block w-full rounded-md border border-gray-200 py-2 pl-10 text-sm outline-2 placeholder:text-gray-500 focus:border-blue-500 focus:ring-blue-500"
                />
                <PhoneIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-blue-500" />
              </div>
            </div>
          </div>

          {/* Driver Email */}
          <div className="mb-4">
            <label htmlFor="driver_email" className="mb-2 block text-sm font-medium">
              Driver Email
            </label>
            <div className="relative mt-2 rounded-md">
              <div className="relative">
                <input
                  id="driver_email"
                  name="driver_email"
                  type="email"
                  defaultValue={truck.driver_email}
                  placeholder="Enter driver email"
                  className="peer block w-full rounded-md border border-gray-200 py-2 pl-10 text-sm outline-2 placeholder:text-gray-500 focus:border-blue-500 focus:ring-blue-500"
                  aria-describedby="driver_email-error"
                />
                <EnvelopeIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-blue-500" />
              </div>
            </div>
             <div id="driver_email-error" aria-live="polite" aria-atomic="true">
              {state.errors?.driver_email &&
                state.errors.driver_email.map((error: string) => (
                  <p key={error} className="mt-2 text-sm text-red-500">
                    {error}
                  </p>
                ))}
            </div>
          </div>

          {/* Driver License */}
          <div className="mb-4">
            <label htmlFor="driver_license" className="mb-2 block text-sm font-medium">
              Driver License
            </label>
            <div className="relative mt-2 rounded-md">
              <div className="relative">
                <input
                  id="driver_license"
                  name="driver_license"
                  type="text"
                  defaultValue={truck.driver_license}
                  placeholder="Enter driver license"
                  className="peer block w-full rounded-md border border-gray-200 py-2 pl-10 text-sm outline-2 placeholder:text-gray-500 focus:border-blue-500 focus:ring-blue-500"
                />
                <IdentificationIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-blue-500" />
              </div>
            </div>
          </div>
        </div>

        <div aria-live="polite" aria-atomic="true">
          {state.message && (
            <p className="mt-2 text-sm text-red-500">
              {state.message}
            </p>
          )}
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-4">
        <Link
          href="/dashboard/trucks"
          className="flex h-10 items-center rounded-lg bg-gray-100 px-4 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-200"
        >
          Cancel
        </Link>
        <Button type="submit">Update Truck</Button>
      </div>
    </form>
  );
}
