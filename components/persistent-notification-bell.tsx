'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Bell } from 'lucide-react';

interface PersistentNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  data?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  priority: string;
  isRead: boolean;
  createdAt: string;
}

interface PersistentNotificationBellProps {
  /**
   * onDark  : cloche blanche, pour la barre de navigation sombre
   * onLight : cloche marine, pour un fond clair (défaut)
   */
  tone?: 'onDark' | 'onLight';
}

const TRIGGER_TONES = {
  onDark: 'text-white hover:bg-white/10 focus-visible:outline-white',
  onLight: 'text-[#071A31] hover:bg-[#071A31]/10 focus-visible:outline-[#071A31]',
};

// Boutons texte du panneau (le panneau n'utilise plus d'icônes)
const textAction =
  'rounded px-1 py-1 text-xs font-semibold underline underline-offset-2 transition hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#071A31] disabled:opacity-50';

export default function PersistentNotificationBell({ tone = 'onLight' }: PersistentNotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<PersistentNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Dérivé de la liste : impossible qu'il se désynchronise
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/notifications');
      if (response.ok) {
        const data = await response.json();
        setNotifications(Array.isArray(data) ? data : []);
      } else {
        console.error('[NOTIFICATIONS] Erreur HTTP:', response.status);
      }
    } catch (error) {
      console.error('[NOTIFICATIONS] Erreur lors du chargement des notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Rafraîchir les notifications toutes les 30 secondes
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fermeture au clic extérieur et à la touche Échap
  useEffect(() => {
    if (!isOpen) return;

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const handleMarkAsRead = async (id: string) => {
    try {
      const response = await fetch(`/api/notifications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: true }),
      });

      if (response.ok) {
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      }
    } catch (error) {
      console.error('Erreur lors du marquage comme lu:', error);
    }
  };

  const handleDeleteNotification = async (id: string) => {
    try {
      const response = await fetch(`/api/notifications/${id}`, { method: 'DELETE' });

      if (response.ok) {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const response = await fetch('/api/notifications/mark-all-read', { method: 'PATCH' });

      if (response.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      }
    } catch (error) {
      console.error('Erreur lors du marquage de tout comme lu:', error);
    }
  };

  const handleClearAll = async () => {
    try {
      const response = await fetch('/api/notifications', { method: 'DELETE' });

      if (response.ok) {
        setNotifications([]);
        setIsOpen(false);
      }
    } catch (error) {
      console.error('Erreur lors de la suppression de tout:', error);
    }
  };

  const getNotificationPriority = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return { classes: 'border-red-200 bg-red-50 text-red-700', text: 'Haute' };
      case 'MEDIUM':
        return { classes: 'border-yellow-200 bg-yellow-50 text-yellow-800', text: 'Moyenne' };
      case 'LOW':
        return { classes: 'border-blue-200 bg-blue-50 text-blue-700', text: 'Basse' };
      default:
        return { classes: 'border-[#071A31]/15 bg-[#071A31]/5 text-[#071A31]/70', text: 'Normale' };
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const now = new Date();
    const diff = now.getTime() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "À l'instant";
    if (minutes < 60) return `Il y a ${minutes} min`;
    if (hours < 24) return `Il y a ${hours} h`;
    if (days < 7) return `Il y a ${days} j`;
    return new Date(timestamp).toLocaleDateString('fr-FR');
  };

  const bellLabel =
    unreadCount > 0
      ? `Notifications, ${unreadCount} non lue${unreadCount > 1 ? 's' : ''}`
      : 'Notifications';

  return (
    <div ref={containerRef} className="relative">
      {/* Bouton de notification avec badge */}
      <button
        type="button"
        onClick={() => {
          if (!isOpen) {
            // Rafraîchir les notifications quand on ouvre le panneau
            fetchNotifications();
          }
          setIsOpen(!isOpen);
        }}
        className={`relative inline-flex h-10 w-10 items-center justify-center rounded-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${TRIGGER_TONES[tone]}`}
        aria-label={bellLabel}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold leading-none text-white"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Panneau : plein écran moins marges sur mobile, 26 rem ancré à la cloche dès `sm` */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="fixed inset-x-3 top-[4.5rem] z-50 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[26rem]"
        >
          <div className="flex max-h-[calc(100dvh-6rem)] flex-col overflow-hidden rounded-xl border border-[#071A31]/20 bg-[#FCFBF8] text-[#071A31] shadow-2xl">
            {/* En-tête */}
            <div className="border-b border-[#071A31]/10 px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-bold">Notifications</h2>
                {unreadCount > 0 && (
                  <p className="text-xs text-[#071A31]/70">
                    {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
                  </p>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                <button type="button" onClick={fetchNotifications} disabled={loading} className={textAction}>
                  {loading ? 'Actualisation…' : 'Actualiser'}
                </button>
                {unreadCount > 0 && (
                  <button type="button" onClick={handleMarkAllAsRead} className={textAction}>
                    Tout marquer comme lu
                  </button>
                )}
                {notifications.length > 0 && (
                  <button type="button" onClick={handleClearAll} className={`${textAction} text-red-700`}>
                    Effacer tout
                  </button>
                )}
              </div>
            </div>

            {/* Liste */}
            <div className="min-h-0 flex-1 overflow-y-auto">
              {loading && notifications.length === 0 ? (
                <p className="px-4 py-10 text-center text-sm text-[#071A31]/70">Chargement…</p>
              ) : notifications.length === 0 ? (
                <p className="px-4 py-10 text-center text-sm text-[#071A31]/70">Aucune notification</p>
              ) : (
                <ul>
                  {notifications.map((notification) => {
                    const priority = getNotificationPriority(notification.priority);
                    const articleUrl =
                      notification.type === 'ARTICLE_PUBLISHED' ? notification.data?.articleUrl : null;

                    return (
                      <li
                        key={notification.id}
                        className={`border-b border-[#071A31]/10 p-4 last:border-b-0 ${
                          notification.isRead
                            ? 'opacity-70'
                            : 'border-l-4 border-l-[#071A31] bg-white pl-3'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <h3 className="min-w-0 break-words text-sm font-semibold">{notification.title}</h3>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${priority.classes}`}
                          >
                            {priority.text}
                          </span>
                        </div>

                        <p className="mt-1 break-words text-sm text-[#071A31]/85">{notification.message}</p>

                        {articleUrl && (
                          <Link
                            href={articleUrl}
                            onClick={() => setIsOpen(false)}
                            className="mt-3 inline-flex rounded-md border border-[#071A31]/30 px-3 py-1.5 text-xs font-semibold transition hover:border-[#071A31] hover:bg-[#071A31]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#071A31]"
                          >
                            Lire l&apos;article
                          </Link>
                        )}

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                          <time dateTime={notification.createdAt} className="text-xs text-[#071A31]/65">
                            {formatTimestamp(notification.createdAt)}
                          </time>

                          <div className="flex flex-wrap items-center gap-x-3">
                            {!notification.isRead && (
                              <button
                                type="button"
                                onClick={() => handleMarkAsRead(notification.id)}
                                className={textAction}
                              >
                                Marquer comme lu
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteNotification(notification.id)}
                              className={`${textAction} text-red-700`}
                            >
                              Supprimer
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}