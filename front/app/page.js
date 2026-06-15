import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-brand-bg flex flex-col items-center justify-center gap-6">
      <h1 className="text-4xl font-bold"><i>Fuss</i>Less</h1>
      <Link href="/login" className="btn-primary">
        Ir al Dashboard / Iniciar Sesión
      </Link>
      <p><i>from Excel chaos to operational system</i></p>
    </div>
  );
}