'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Sidebar({ user }) {
  const [isExpanded, setIsExpanded] = useState(true);

  const toggleSidebar = () => {
    setIsExpanded(!isExpanded);
  };

  const userInitial = user?.email ? user.email.charAt(0).toUpperCase() : 'U';

  return (
    <aside className={`${isExpanded ? 'w-64' : 'w-20'} sidebar-container`}>
      
      {/* Parte Superior: Botón de menú */}
      <div>
        <div className={`flex items-center mb-8 ${isExpanded ? 'justify-between' : 'justify-center'}`}>
          <button 
            onClick={toggleSidebar} 
            className="p-2 hover:bg-brand-border rounded-lg transition-colors cursor-pointer"
            aria-label="Toggle Sidebar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
        </div>

        {/* Links de Navegación usando la utilidad sidebar-link */}
        <nav className="space-y-2">
          <Link href="/dashboard" className="sidebar-link">
            <span className="text-xl">🏠</span>
            {isExpanded && <span className="text-sm font-medium">Inicio</span>}
          </Link>

          <Link href="/dashboard/analytics" className="sidebar-link">
            <span className="text-xl">📊</span>
            {isExpanded && <span className="text-sm font-medium">Estadísticas</span>}
          </Link>

          <Link href="/dashboard/settings" className="sidebar-link">
            <span className="text-xl">⚙️</span>
            {isExpanded && <span className="text-sm font-medium">Ajustes</span>}
          </Link>
        </nav>
      </div>

      {/* Parte Inferior: Perfil de usuario */}
      <div className="flex items-center space-x-4 p-2 border-t border-brand-border pt-4">
        <div className="sidebar-avatar">
          {userInitial}
        </div>
        {isExpanded && (
          <div className="flex flex-col overflow-hidden whitespace-nowrap">
            <span className="text-sm font-medium truncate">Usuario Activo</span>
            <span className="text-xs text-zinc-400 truncate">{user?.email || 'sin-sesion@email.com'}</span>
          </div>
        )}
      </div>
    </aside>
  );
}