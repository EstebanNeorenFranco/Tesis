'use client';

import { useState } from 'react';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

// Cliente básico para registrar usuarios desde el cliente (signUp)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseClient = createSupabaseClient(supabaseUrl, supabaseAnonKey);

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (isRegistering) {
      // Registro convencional
      const { error } = await supabaseClient.auth.signUp({ email, password });
      if (error) {
        setError(error.message);
      } else {
        alert('¡Usuario registrado con éxito! Ahora puedes iniciar sesión.');
        setIsRegistering(false);
      }
      setLoading(false);
    } else {
      try {
        // 🚀 MAGIA: Enviamos los datos a un endpoint interno que creará las cookies
        const response = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        const result = await response.json();

        if (!response.ok) {
          setError(result.error || 'Error al iniciar sesión');
          setLoading(false);
        } else {
          // Si las cookies se crearon con éxito, vamos al dashboard de verdad
          window.location.href = '/dashboard';
        }
      } catch (err) {
        setError('Error de conexión con el servidor.');
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 text-white">
      <div className="bg-zinc-900 p-8 rounded-2xl w-full max-w-md border border-zinc-800 shadow-xl">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {isRegistering ? 'Crea tu cuenta' : 'Inicia Sesión'}
        </h2>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-zinc-400">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              placeholder="tu@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-zinc-400">Contraseña</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 p-3 rounded-lg font-medium transition-colors mt-2"
          >
            {loading ? 'Cargando...' : isRegistering ? 'Registrarse' : 'Ingresar'}
          </button>
        </form>

        <p className="text-center text-sm text-zinc-400 mt-6">
          {isRegistering ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}
          <button
            type="button"
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-blue-500 hover:underline ml-1 font-medium"
          >
            {isRegistering ? 'Inicia sesión' : 'Regístrate'}
          </button>
        </p>
      </div>
    </div>
  );
}