import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(request) {
  const cookieStore = await cookies();
  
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

  try {
    // 1. Control de seguridad
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    // 🛑 Modificado: Si falla la sesión, respondemos success: false pero status 200 para no romper el fetch
    if (authError || !user) {
      return NextResponse.json({ 
        success: false, 
        error: 'Tu sesión expiró o no estás autorizado. Volvé a iniciar sesión.' 
      }, { status: 200 });
    }

    // 2. Parseamos el body
    const body = await request.json();
    const { fileName, dataType, data } = body; 

    // 🛑 Modificado: Validación de parámetros
    if (!data || data.length === 0 || !dataType || !fileName) {
      return NextResponse.json({ 
        success: false, 
        error: 'El archivo está vacío o faltan parámetros (Asegurate de elegir el Tipo de Información).' 
      }, { status: 200 });
    }

    // 3. Armamos el payload
    const payload = {
      user_id: user.id,
      file_name: fileName,
      data_type: dataType, 
      raw_data: data,      
      updated_at: new Date().toISOString()
    };

    // 4. UPSERT en Supabase
    const { error: upsertError } = await supabase
      .from('business_metrics')
      .upsert(payload, { onConflict: 'user_id,data_type' });

    // 🛑 Modificado: Si falla Supabase
    if (upsertError) {
      console.error('[SUPABASE UPSERT ERROR]:', upsertError);
      return NextResponse.json({ 
        success: false, 
        error: `Error en base de datos: ${upsertError.message}` 
      }, { status: 200 });
    }

    // 🎉 ÉXITO TOTAL
    return NextResponse.json({ 
      success: true, 
      message: `Módulo de [${dataType}] actualizado correctamente.` 
    }, { status: 200 });

  } catch (error) {
    console.error('[SERVER INTERNAL ERROR]:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Ocurrió un error inesperado dentro del servidor.' 
    }, { status: 200 });
  }
}