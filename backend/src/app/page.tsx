import { ProfileForm } from "@/features/profile/components/profile-form";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <section className="mx-auto max-w-lg rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Tu identidad profesional</h1>
        <p className="mb-6 mt-2 text-slate-600">Configura los datos de tu actividad.</p>
        <ProfileForm />
      </section>
    </main>
  );
}
