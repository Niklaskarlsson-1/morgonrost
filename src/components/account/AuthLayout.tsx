import type { ReactNode } from 'react';

export function AuthLayout({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="container-page py-10 lg:py-16">
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-4xl">{title}</h1>
        <p className="mt-2 mb-8 text-muted">{intro}</p>
        {children}
      </div>
    </div>
  );
}

export function AuthFormSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-busy="true" aria-label="Laddar formuläret">
      <div className="skeleton h-16 w-full" />
      <div className="skeleton h-16 w-full" />
      <div className="skeleton h-12 w-full" />
    </div>
  );
}
