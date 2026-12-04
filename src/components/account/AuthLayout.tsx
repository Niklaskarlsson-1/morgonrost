import type { ReactNode } from 'react';

export function AuthLayout({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="container-page grid min-h-[70vh] place-items-center py-12">
      <div className="card w-full max-w-md p-8">
        <h1 className="text-3xl font-semibold">{title}</h1>
        <p className="mt-2 mb-8 text-muted">{intro}</p>
        {children}
      </div>
    </div>
  );
}

export function AuthFormSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Laddar formuläret">
      <div className="skeleton h-16 w-full" />
      <div className="skeleton h-16 w-full" />
      <div className="skeleton h-12 w-full" />
    </div>
  );
}
