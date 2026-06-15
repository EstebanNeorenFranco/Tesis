'use client';

import Link from 'next/link';

// ==========================================
// CONFIGURATION & STYLES
// ==========================================
const LINK_CLASS = "sidebar-link has-tooltip transition-colors duration-150 hover:bg-gray-50";
const STORE_CLASS = "sidebar-link has-tooltip transition-colors duration-150 hover:bg-green-50 hover:text-green-600 cursor-pointer";

export default function Sidebar({ user, onOpenMarketplace }) {
  const userInitial = user?.email ? user.email.charAt(0).toUpperCase() : 'U';

  const userFeatures = [
    {
      href: '/dashboard/analytics',
      label: 'Analytics',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125C16.5 4.125 16.5 4.125 16.5 4.125Z" />
        </svg>
      ),
    },
    {
      href: '/dashboard/crm',
      label: 'CRM',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
        </svg>
      ),
    }
  ];

  return (
    <aside className="w-16 sidebar-container select-none">
      <div className="flex flex-col items-center gap-4 w-full">
        
        {/* BRAND IDENTITY */}
        <Link href="/dashboard">
          <div className="w-10 h-10 bg-brand-accent rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm mb-2 hover:opacity-90 transition-opacity cursor-pointer">
            <b><i>FF</i></b>
          </div>
        </Link>

        {/* NAVIGATION SYSTEM */}
        <nav className="flex flex-col gap-2 w-full items-center">
          {userFeatures.map((item, index) => (
            <Link 
              key={item.href} 
              href={item.href} 
              className={LINK_CLASS}
              draggable 
              onDragStart={(e) => {
                e.dataTransfer.setData("text/plain", JSON.stringify({ index, label: item.label, href: item.href }));
              }}
            >
              {item.icon}
              <span className="tooltip-text">{item.label}</span>
            </Link>
          ))}

          <hr className="w-8 border-gray-100 my-1" />

          {/* MARKETPLACE TRIGGER */}
          <button onClick={onOpenMarketplace} className={STORE_CLASS}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span className="tooltip-text">Add Feature</span>
          </button>

        </nav>
      </div>

      {/* FOOTER SYSTEM */}
      <div className="flex flex-col items-center gap-3 w-full pb-2">
        <Link href="/dashboard/settings" className={LINK_CLASS}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.43l-1.003.754c-.29.218-.44.57-.417.93.004.074.006.148.006.222 0 .074-.002.148-.006.222-.024.36.126.712.417.93l1.003.754a1.125 1.125 0 0 1 .26 1.43l-1.296 2.247a1.125 1.125 0 0 1-1.37.49l-1.216-.456c-.356-.133-.751-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.43l1.004-.754c.29-.218.44-.57.416-.93a6.515 6.515 0 0 1-.006-.222c0-.074.002-.148.006-.222.024-.36-.126-.712-.416-.93l-1.004-.754a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.49l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
          </svg>
          <span className="tooltip-text">Settings</span>
        </Link>
        
        {/* USER AVATAR */}
        <div className="w-10 h-10 bg-zinc-200 text-zinc-700 rounded-full flex items-center justify-center font-semibold text-sm shadow-sm cursor-pointer hover:bg-zinc-300 transition-colors relative group">
          {userInitial}
          <span className="absolute left-16 bg-zinc-900 text-white text-[11px] px-2 py-1 rounded md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-md">
            {user?.email || 'User'}
          </span>
        </div>
      </div>
    </aside>
  );
}