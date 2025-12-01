'use client';

import {
  FunnelIcon,
  HomeIcon,
  ShoppingCartIcon,
  TruckIcon,
  ClipboardDocumentIcon
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

// Map of links to display in the side navigation.
// Depending on the size of the application, this would be stored in a database.
const links = [
  { name: 'Home', href: '/dashboard', icon: HomeIcon },
  { name: 'Orders', href: '/dashboard/orders', icon: ShoppingCartIcon },
  { name: 'Planification', href: '/dashboard/planification', icon: ClipboardDocumentIcon },
  { name: 'Dosage', href: '/dashboard/dosage', icon: FunnelIcon },
  { name: 'Trucks', href: '/dashboard/trucks', icon: TruckIcon },
];

export default function NavLinks() {
  const pathnamee = usePathname();
  return (
    <>
      {links.map((link) => {
        const LinkIcon = link.icon;
        return (
          <Link
            key={link.name}
            href={link.href}
            className={ clsx("flex h-[48px] grow items-center shadow-lg bg-gray-50 justify-center gap-2 rounded-md bg-gray-50 p-3 text-sm font-medium hover:bg-yellow-100 hover:text-yellow-600 md:flex-none md:justify-start md:p-2 md:px-3",
              {
                'bg-yellow-100 text-yellow-600': pathnamee === link.href,
              },
            )}
          >
            <LinkIcon className="w-6" />
            <p className="hidden md:block">{link.name}</p>
          </Link>
        );
      })}
    </>
  );
}
