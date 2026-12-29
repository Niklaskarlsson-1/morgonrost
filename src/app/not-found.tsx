import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-page py-16 lg:py-24">
      <h1 className="text-4xl sm:text-5xl">Sidan finns inte</h1>
      <p className="mt-4 text-muted">Adressen är fel, eller så har sidan tagits bort.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn-primary">
          Till startsidan
        </Link>
        <Link href="/produkter" className="btn-ghost">
          Alla produkter
        </Link>
      </div>
    </div>
  );
}
