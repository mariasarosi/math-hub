import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-lg flex-1 flex-col items-start justify-center px-6 py-20">
      <h1 className="text-4xl font-medium">Pagina nu există</h1>
      <p className="mt-3 text-lg text-muted">Poate a fost ștearsă sau linkul este greșit.</p>
      <Link href="/panou" className="btn btn-primary mt-6">Înapoi la panou</Link>
    </main>
  );
}
