'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { useAuth } from '@/lib/hooks/useAuth';
import { Initial, btnPrimary } from '@/components/profile-ui';

interface SidebarItem {
  title: string;
  label?: string;
  href: string;
}

const sidebarItems: SidebarItem[] = [
  { title: 'Profil', label: 'Gérez votre profil public', href: '/profile' },
  { title: 'Notifications', label: 'Préférences de notifications', href: '/profile/notifications' },
  { title: 'Sécurité', label: '2FA et sécurité du compte', href: '/profile/security' },
];

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  // Vérification de la session en cours : on affiche un loader, jamais « Accès refusé » trop tôt
  if (isLoading) {
    return (
      <div className="clearbg flex min-h-screen items-center justify-center px-4">
        <div role="status" aria-live="polite" className="flex flex-col items-center gap-4">
          <span
            aria-hidden="true"
            className="h-10 w-10 animate-spin rounded-full border-4 border-[#071A31]/15 border-t-[#071A31]"
          />
          <p className="text-sm font-semibold text-[#071A31]/70">Chargement de votre espace...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="clearbg flex min-h-screen items-center justify-center px-4">
        <div className="max-w-md rounded-xl border border-[#071A31]/15 bg-white p-8 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">Accès refusé</h1>
          <p className="mb-6 mt-2 text-[#071A31]/75">
            Vous devez être connecté pour accéder à cette page.
          </p>
          <Link href="/login" className={btnPrimary}>
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="clearbg flex min-h-screen pt-24 lg:pt-0">
      {/* Fond sombre derrière le menu (mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-x-0 bottom-0 top-24 z-30 bg-[#071A31]/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        id="profile-sidebar"
        className={`fixed bottom-0 left-0 top-24 lg:top-0 z-40 w-72 max-w-[85vw] transform border-r border-[#071A31]/15 bg-white transition-transform duration-200 ease-in-out lg:static lg:z-auto lg:w-72 lg:max-w-none lg:shrink-0 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sur grand écran, le fond de la sidebar occupe toute la hauteur (du header au footer)
            et son contenu reste visible pendant le défilement */}
        <div className="flex h-full flex-col lg:sticky top-24 lg:top-0 lg:h-[calc(100vh-6rem)] pt-24">
          {/* Utilisateur */}
          <div className="flex items-center gap-3 border-b border-[#071A31]/15 p-5">
            <Initial name={user.username} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{user.username}</p>
              <p className="truncate text-xs text-[#071A31]/65">{user.email}</p>
            </div>
          </div>

          {/* Navigation */}
          <nav aria-label="Espace personnel" className="flex-1 space-y-1 overflow-y-auto p-3">
            {sidebarItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setSidebarOpen(false)}
                  className={`block rounded-md px-3 py-2.5 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31] ${
                    isActive
                      ? 'bg-[#071A31] text-[#FCFBF8]'
                      : 'text-[#071A31] hover:bg-[#071A31]/5'
                  }`}
                >
                  <span className="block truncate text-sm font-semibold">{item.title}</span>
                  {item.label && (
                    <span
                      className={`mt-0.5 block truncate text-xs ${
                        isActive ? 'text-[#FCFBF8]/75' : 'text-[#071A31]/65'
                      }`}
                    >
                      {item.label}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Pied de sidebar */}
          <div className="border-t border-[#071A31]/15 p-3">
            <Link
              href="/"
              className="block rounded-md px-3 py-2.5 text-sm font-semibold text-[#071A31] transition hover:bg-[#071A31]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#071A31]"
            >
              ← Retour au site
            </Link>
          </div>
        </div>
      </aside>

      {/* Contenu */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barre mobile */}
        <div className="border-b border-[#071A31]/15 bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Ouvrir le menu du profil"
              aria-expanded={sidebarOpen}
              aria-controls="profile-sidebar"
              className="rounded-md p-2 text-[#071A31] transition hover:bg-[#071A31]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#071A31]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="text-lg font-bold">Profil</p>
            <div className="w-9" aria-hidden="true" />
          </div>
        </div>

        <div className="flex-1 p-4 sm:p-8">{children}</div>
      </div>
    </div>
  );
}