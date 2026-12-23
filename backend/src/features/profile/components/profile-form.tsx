"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";
import { profileSchema } from "../schemas/profile";

const fields = [
  ["businessName", "Nombre profesional", "text"],
  ["taxId", "NIF o CIF", "text"],
  ["phone", "Teléfono", "tel"],
  ["email", "Correo electrónico", "email"],
  ["address", "Dirección", "text"],
] as const;

type ProfileValues = {
  businessName: string;
  taxId: string;
  phone: string;
  email: string;
  address: string;
  hourlyRate: number;
  travelCost: number;
  vatRate: number;
  logoUrl: string | null;
};

const emptyValues: ProfileValues = {
  businessName: "",
  taxId: "",
  phone: "",
  email: "",
  address: "",
  hourlyRate: 45,
  travelCost: 0,
  vatRate: 21,
  logoUrl: null,
};

export function ProfileForm() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [values, setValues] = useState<ProfileValues>(emptyValues);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");

  useEffect(() => {
    async function loadSessionAndProfile() {
      const { data } = await supabase.auth.getUser();
      const currentUser = data.user ?? null;
      setUser(currentUser);

      if (currentUser) {
        const { data: profile } = await supabase
          .from("profiles")
          .select(
            "business_name, tax_id, phone, email, address, hourly_rate, travel_cost, vat_rate, logo_url"
          )
          .eq("id", currentUser.id)
          .maybeSingle();

        if (profile) {
          setValues({
            businessName: profile.business_name ?? "",
            taxId: profile.tax_id ?? "",
            phone: profile.phone ?? "",
            email: profile.email ?? currentUser.email ?? "",
            address: profile.address ?? "",
            hourlyRate: Number(profile.hourly_rate ?? 45),
            travelCost: Number(profile.travel_cost ?? 0),
            vatRate: Number(profile.vat_rate ?? 21),
            logoUrl: profile.logo_url ?? null,
          });
        } else {
          setValues((prev) => ({ ...prev, email: currentUser.email ?? "" }));
        }
      }

      setLoading(false);
    }

    loadSessionAndProfile();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");

    if (!email || password.length < 6) {
      setMessage("Introduce un correo válido y una contraseña de al menos 6 caracteres.");
      return;
    }

    setSaving(true);
    const response =
      authMode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    setSaving(false);

    if (response.error) {
      setMessage(`Error: ${response.error.message}`);
      return;
    }

    if (authMode === "signup" && !response.data.session) {
      setMessage("Cuenta creada. Revisa tu correo para confirmarla e inicia sesión.");
    } else {
      setMessage("Sesión iniciada correctamente.");
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;

    const formData = new FormData(event.currentTarget);
    const logoFile = formData.get("logo");

    const parsed = profileSchema.safeParse({
      businessName: formData.get("businessName"),
      taxId: formData.get("taxId"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      address: formData.get("address"),
      hourlyRate: Number(formData.get("hourlyRate")),
      travelCost: Number(formData.get("travelCost")),
      vatRate: Number(formData.get("vatRate")),
    });

    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      setMessage("Revisa los campos indicados.");
      return;
    }

    setErrors({});
    setSaving(true);
    setMessage("");

    let logoUrl = values.logoUrl;

    if (logoFile instanceof File && logoFile.size > 0) {
      const ext = logoFile.name.split(".").pop() || "png";
      const filePath = `${user.id}/logo.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("logos")
        .upload(filePath, logoFile, { upsert: true });

      if (uploadError) {
        setSaving(false);
        setMessage(`Error al subir el logo: ${uploadError.message}`);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("logos")
        .getPublicUrl(filePath);
      logoUrl = publicUrlData.publicUrl;
    }

    const { error: upsertError } = await supabase.from("profiles").upsert({
      id: user.id,
      business_name: parsed.data.businessName,
      tax_id: parsed.data.taxId,
      phone: parsed.data.phone,
      email: parsed.data.email,
      address: parsed.data.address,
      hourly_rate: parsed.data.hourlyRate,
      travel_cost: parsed.data.travelCost,
      vat_rate: parsed.data.vatRate,
      logo_url: logoUrl,
      updated_at: new Date().toISOString(),
    });

    setSaving(false);

    if (upsertError) {
      setMessage(`Error al guardar el perfil: ${upsertError.message}`);
      return;
    }

    setValues({ ...parsed.data, logoUrl });
    setMessage("Perfil guardado correctamente.");
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setValues(emptyValues);
    setMessage("Sesión cerrada.");
  }

  if (loading) {
    return <p className="text-slate-600">Cargando...</p>;
  }

  if (!user) {
    return (
      <form onSubmit={handleAuth} className="grid gap-4">
        <h2 className="text-lg font-semibold">
          {authMode === "login" ? "Iniciar sesión" : "Crear cuenta"}
        </h2>
        <label className="grid gap-1 font-medium">
          Correo electrónico
          <input
            name="email"
            type="email"
            required
            className="rounded-lg border border-slate-300 p-3"
          />
        </label>
        <label className="grid gap-1 font-medium">
          Contraseña
          <input
            name="password"
            type="password"
            required
            minLength={6}
            className="rounded-lg border border-slate-300 p-3"
          />
        </label>
        <button
          disabled={saving}
          className="min-h-12 rounded-lg bg-blue-600 px-4 font-semibold text-white disabled:opacity-60"
          type="submit"
        >
          {saving ? "Procesando..." : authMode === "login" ? "Entrar" : "Registrarse"}
        </button>
        <button
          type="button"
          onClick={() => {
            setAuthMode(authMode === "login" ? "signup" : "login");
            setMessage("");
          }}
          className="text-sm text-blue-600 underline"
        >
          {authMode === "login"
            ? "¿No tienes cuenta? Regístrate"
            : "¿Ya tienes cuenta? Inicia sesión"}
        </button>
        <p role="status" className="text-sm">{message}</p>
      </form>
    );
  }

  return (
    <form onSubmit={handleSave} className="grid gap-4">
      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>{user.email}</span>
        <button type="button" onClick={handleSignOut} className="text-red-600 underline">
          Cerrar sesión
        </button>
      </div>

      {fields.map(([name, label, type]) => (
        <label key={name} className="grid gap-1 font-medium">
          {label}
          <input
            name={name}
            type={type}
            defaultValue={values[name]}
            className="rounded-lg border border-slate-300 p-3"
          />
          {errors[name]?.map((error) => (
            <span key={error} className="text-sm text-red-700">
              {error}
            </span>
          ))}
        </label>
      ))}

      <label className="grid gap-1 font-medium">
        Logo (opcional)
        <input name="logo" type="file" accept="image/*" className="rounded-lg border border-slate-300 p-3" />
      </label>

      {values.logoUrl && (
        <img
          src={values.logoUrl}
          alt="Logo actual"
          className="h-16 w-auto rounded border border-slate-200 object-contain"
        />
      )}

      <label className="grid gap-1 font-medium">
        Tarifa horaria (€)
        <input
          name="hourlyRate"
          type="number"
          min="0"
          step="0.01"
          defaultValue={values.hourlyRate}
          className="rounded-lg border border-slate-300 p-3"
        />
      </label>
      <label className="grid gap-1 font-medium">
        Desplazamiento (€)
        <input
          name="travelCost"
          type="number"
          min="0"
          step="0.01"
          defaultValue={values.travelCost}
          className="rounded-lg border border-slate-300 p-3"
        />
      </label>
      <label className="grid gap-1 font-medium">
        IVA predeterminado
        <select
          name="vatRate"
          defaultValue={String(values.vatRate)}
          className="rounded-lg border border-slate-300 p-3"
        >
          <option value="21">21 %</option>
          <option value="10">10 %</option>
        </select>
      </label>
      <button
        disabled={saving}
        className="min-h-12 rounded-lg bg-blue-600 px-4 font-semibold text-white disabled:opacity-60"
        type="submit"
      >
        {saving ? "Guardando..." : "Guardar perfil"}
      </button>
      <p role="status" className="text-sm">{message}</p>
    </form>
  );
}