// app/dashboard/page.js
// ⚠️ NOTA: Este archivo NO lleva 'use client' arriba. Es un Server Component.

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import ClientDashboardPage from './ClientDashboardPage'; // Tu vista interactiva

export default async function DashboardPage() {
  const cookieStore = await cookies();

  // Creamos el cliente de Supabase para leer la cookie de sesión actual
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {}
        },
      },
    }
  );

  // Traemos los datos del usuario autenticado
  const { data: { user }, error } = await supabase.auth.getUser();

  // Si no hay sesión válida o hubo error, lo mandamos de patitas a la calle (al login)
  if (error || !user) {
    redirect('/login');
  }

  // Preparamos un objeto limpio de usuario para mandarle al cliente
  const cleanUser = {
    id: user.id,
    email: user.email,
    // Puedes meter acá campos extra si los tenés (user_metadata, etc)
  };

  // Renderizamos el dashboard interactivo pasándole el usuario REAL
  return <ClientDashboardPage user={cleanUser} />;
}