import LoginForm from '@/app/ui/login-form';
import { Suspense } from 'react';
import Image from 'next/image';
 
export default function LoginPage() {
  return (
    <main className="flex items-center justify-center h-screen">
      <div className="relative mx-auto flex w-full max-w-[400px] flex-col space-y-2.5 p-4">
        <div className="flex h-32 w-full items-center justify-center rounded-lg bg-yellow-500 p-3 md:h-48">
          <div className="w-64 text-white md:w-80">
            <Image
                src="/frumecar.png"
                width={1000}
                height={1000}
                alt="Frumecar Logo"
                className="w-full h-auto"
            />
          </div>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}