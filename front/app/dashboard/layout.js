import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import Sidebar from '@/components/Sidebar'; // Si te da error de "Module not found", pon la ruta con puntos: ../../components/Sidebar o donde esté.

async function getSupabaseServer() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {}
        },
      },
    }
  );
}

export default async function DashboardLayout({ children }) {
  const supabase = await getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  // 🛡️ SOLUCIÓN: Solo rebotamos si el objeto "user" NO existe.
  // Ignoramos los errores menores de inicialización para evitar bucles.
  if (!user) {
    redirect('/login');
  }

  return (
    <div className="flex min-h-screen bg-brand-bg text-brand-text pl-20 ">
      {/* Pasamos el usuario verificado directamente al Sidebar */}
      <Sidebar user={user} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}