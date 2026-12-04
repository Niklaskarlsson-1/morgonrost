import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">Sidan finns inte</h1>
      <p className="mx-auto mt-4 max-w-md text-muted">
        Den kan ha flyttats, eller så har produkten tagit slut för gott. Prova att söka, eller börja om från
        startsidan.
      </p>
      <div className="mt-8 flex justify-center gap-3">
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
