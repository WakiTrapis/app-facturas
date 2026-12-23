import { ProfileForm } from "@/features/profile/components/profile-form";
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <section className="mx-auto max-w-lg rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Tu identidad profesional</h1>
        <p className="mb-6 mt-2 text-slate-600">Configura los datos de tu actividad.</p>
        <ProfileForm />
        <Link
          href="/presupuestos"
          className="inline-flex min-h-12 items-center justify-center rounded-lg border border-blue-600 px-4 font-semibold text-blue-600"
        >
        Ir a Presupuestos
        </Link>
      </section>
    </main>
  );
}
