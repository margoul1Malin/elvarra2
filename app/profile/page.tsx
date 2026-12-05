'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/lib/hooks/useAuth';
import {
  Panel,
  Tag,
  Initial,
  btnOutline,
  pageTitle,
  pageLead,
} from '@/components/profile-ui';

export default function ProfilePage() {
  const { user } = useAuth();
  const [showEmail, setShowEmail] = useState(false);

  if (!user) {
    return null;
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getRoleBadge = () => {
    if (user.isSuperAdmin) return <Tag tone="danger">Super Admin</Tag>;
    if (user.isAdmin) return <Tag tone="warning">Admin</Tag>;
    return <Tag tone="outline">Utilisateur</Tag>;
  };

  const roleLabel = user.isSuperAdmin
    ? 'Super Administrateur'
    : user.isAdmin
      ? 'Administrateur'
      : 'Utilisateur';

  const infoTerm = 'text-xs font-semibold uppercase tracking-wide text-[#071A31]/60';

  return (
    <div className="mx-auto max-w-6xl space-y-6 pt-24">
      {/* En-tête */}
      <div>
        <h1 className={pageTitle}>Mon profil</h1>
        <p className={pageLead}>Gérez vos informations personnelles et vos préférences</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Colonne principale */}
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Panel
            title="Informations personnelles"
            description="Vos informations de base et votre statut"
          >
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <Initial name={user.username} size="lg" />
              <div className="w-full min-w-0 space-y-2 text-center sm:w-auto sm:text-left">
                <div className="flex flex-col items-center gap-2 sm:flex-row">
                  <h3 className="break-words text-2xl font-bold">{user.username}</h3>
                  {getRoleBadge()}
                </div>
                <p className="text-sm text-[#071A31]/70">
                  Membre depuis {formatDate(user.createdAt)}
                </p>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-5 border-t border-[#071A31]/15 pt-6 sm:grid-cols-2">
              <div className="min-w-0">
                <dt className={infoTerm}>Email</dt>
                <dd className="mt-1 flex items-center gap-2 text-sm">
                  <span className="break-all">{showEmail ? user.email : '••••••••@••••••••'}</span>
                  <button
                    type="button"
                    onClick={() => setShowEmail(!showEmail)}
                    aria-label={showEmail ? "Masquer l'email" : "Afficher l'email"}
                    className="shrink-0 rounded p-1.5 text-[#071A31]/70 transition hover:bg-[#071A31]/5 hover:text-[#071A31] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#071A31]"
                  >
                    {showEmail ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </dd>
              </div>
              <div>
                <dt className={infoTerm}>Date d&apos;inscription</dt>
                <dd className="mt-1 text-sm">{formatDate(user.createdAt)}</dd>
              </div>
              <div>
                <dt className={infoTerm}>Statut du compte</dt>
                <dd className="mt-1 text-sm">Actif</dd>
              </div>
              <div>
                <dt className={infoTerm}>Rôle</dt>
                <dd className="mt-1 text-sm">{roleLabel}</dd>
              </div>
            </dl>
          </Panel>

          <Panel title="Statistiques" description="Votre activité sur ELVARRA">
            <dl className="grid grid-cols-2 divide-x divide-[#071A31]/15 text-center">
              <div className="px-2">
                <dd className="text-3xl font-extrabold">0</dd>
                <dt className="mt-1 text-sm text-[#071A31]/70">Articles lus</dt>
              </div>
              <div className="px-2">
                <dd className="text-3xl font-extrabold">0</dd>
                <dt className="mt-1 text-sm text-[#071A31]/70">Commentaires</dt>
              </div>
            </dl>
          </Panel>
        </div>

        {/* Colonne latérale */}
        <div className="flex min-w-0 flex-col gap-6">
          <Panel title="Actions rapides" compact>
            <div className="flex flex-col gap-3">
              <Link href="/profile/security" className={btnOutline}>
                Sécurité
              </Link>
              <Link href="/profile/notifications" className={btnOutline}>
                Notifications
              </Link>
            </div>
          </Panel>

          <Panel title="Sécurité" compact>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span>Authentification 2FA</span>
                <Tag tone={user.twoFactorEnabled ? 'solid' : 'outline'}>
                  {user.twoFactorEnabled ? 'Activée' : 'Non activée'}
                </Tag>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Email vérifié</span>
                <Tag tone={user.isEmailVerified ? 'solid' : 'outline'}>
                  {user.isEmailVerified ? 'Vérifié' : 'Non vérifié'}
                </Tag>
              </div>
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <span>Dernière connexion</span>
                <span className="text-xs text-[#071A31]/70">
                  {user.lastLoginAt ? formatDate(user.lastLoginAt) : 'Jamais'}
                </span>
              </div>
            </div>
          </Panel>

          <Panel title="Besoin d'aide ?" compact>
            <div className="flex flex-col gap-3">
              <Link href="/contact" className={btnOutline}>
                Contacter le support
              </Link>
              <Link href="/a-propos" className={btnOutline}>
                À propos d&apos;ELVARRA
              </Link>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}