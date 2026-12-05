'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { useNotifications } from '@/lib/contexts/NotificationContext';
import {
  Panel,
  Tag,
  Toggle,
  Row,
  Tips,
  Callout,
  btnPrimary,
  btnOutline,
  btnDangerOutline,
  textAction,
  pageTitle,
  pageLead,
} from '@/components/profile-ui';
import type { TagTone } from '@/components/profile-ui';

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

interface CategorySubscription {
  id: string;
  categoryId: string;
  category: Category;
  type: 'ALL_ARTICLES' | 'FEATURED_ONLY' | 'PREMIUM_ONLY' | 'CUSTOM';
  notifyOnPublish: boolean;
  notifyOnUpdate: boolean;
  notifyOnComment: boolean;
  frequency: 'IMMEDIATE' | 'HOURLY' | 'DAILY' | 'WEEKLY' | 'NEVER';
}

interface NotificationSettings {
  id: string;
  pushNotifications: boolean;
  inAppNotifications: boolean;
  newArticles: boolean;
  commentReplies: boolean;
  securityAlerts: boolean;
  newsletter: boolean;
  marketing: boolean;
  frequency: 'IMMEDIATE' | 'HOURLY' | 'DAILY' | 'WEEKLY' | 'NEVER';
  quietHoursStart?: string;
  quietHoursEnd?: string;
  emailNotifications: {
    id: string;
    welcome: boolean;
    articlePublished: boolean;
    commentReply: boolean;
    securityAlert: boolean;
    newsletter: boolean;
    custom: boolean;
    htmlEmails: boolean;
    plainTextEmails: boolean;
    emailSignature?: string;
  };
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [subscriptions, setSubscriptions] = useState<CategorySubscription[]>([]);
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [notificationsLoading, setNotificationsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchNotificationData();
    }
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchNotificationData = async () => {
    try {
      const [categoriesResponse, subscriptionsResponse, settingsResponse, notificationsResponse] = await Promise.all([
        fetch('/api/categories'),
        fetch('/api/profile/notifications/subscriptions'),
        fetch('/api/profile/notifications/settings'),
        fetch('/api/notifications')
      ]);

      if (categoriesResponse.ok) {
        const categoriesData = await categoriesResponse.json();
        setCategories(categoriesData);
      }

      if (subscriptionsResponse.ok) {
        const subscriptionsData = await subscriptionsResponse.json();
        setSubscriptions(subscriptionsData);
      }

      if (settingsResponse.ok) {
        const settingsData = await settingsResponse.json();
        console.log('🔔 [NOTIFICATIONS] Paramètres chargés:', settingsData);
        setSettings(settingsData);
      } else {
        console.error('❌ [NOTIFICATIONS] Erreur chargement paramètres:', settingsResponse.status);
      }

      if (notificationsResponse.ok) {
        const notificationsData = await notificationsResponse.json();
        console.log('🔔 [NOTIFICATIONS] Notifications chargées:', notificationsData.length);
        setNotifications(notificationsData);
      } else {
        console.error('❌ [NOTIFICATIONS] Erreur chargement notifications:', notificationsResponse.status);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des notifications:', error);
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: 'Impossible de charger les paramètres de notifications.',
      });
    } finally {
      setIsLoading(false);
      setNotificationsLoading(false);
    }
  };

  const handleSubscriptionToggle = async (categoryId: string, enabled: boolean) => {
    try {
      if (enabled) {
        // Créer un nouvel abonnement
        const response = await fetch('/api/profile/notifications/subscriptions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            categoryId,
            type: 'ALL_ARTICLES',
            notifyOnPublish: true,
            notifyOnUpdate: false,
            notifyOnComment: false,
            frequency: 'IMMEDIATE'
          }),
        });

        if (response.ok) {
          const newSubscription = await response.json();
          setSubscriptions(prev => [...prev, newSubscription]);
          addNotification({
            type: 'success',
            title: 'Abonnement activé',
            message: 'Vous recevrez maintenant des notifications pour cette catégorie.',
          });
        }
      } else {
        // Supprimer l'abonnement
        const subscription = subscriptions.find(s => s.categoryId === categoryId);
        if (subscription) {
          const response = await fetch(`/api/profile/notifications/subscriptions/${subscription.id}`, {
            method: 'DELETE',
          });

          if (response.ok) {
            setSubscriptions(prev => prev.filter(s => s.id !== subscription.id));
            addNotification({
              type: 'success',
              title: 'Abonnement désactivé',
              message: 'Vous ne recevrez plus de notifications pour cette catégorie.',
            });
          }
        }
      }
    } catch (error) {
      console.error('Erreur lors de la modification de l\'abonnement:', error);
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: 'Impossible de modifier l\'abonnement.',
      });
    }
  }; 

  const handleSettingsChange = (field: keyof NotificationSettings, value: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    if (settings) {
      setSettings(prev => prev ? { ...prev, [field]: value } : null);
    }
  };

  const handleEmailSettingsChange = (field: string, value: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    if (settings?.emailNotifications) {
      setSettings(prev => prev ? {
        ...prev,
        emailNotifications: {
          ...prev.emailNotifications,
          [field]: value
        }
      } : null);
    }
  };

  const handleSaveSettings = async () => {
    if (!settings) return;

    setIsSaving(true);
    try {
      const response = await fetch('/api/profile/notifications/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        addNotification({
          type: 'success',
          title: 'Paramètres sauvegardés',
          message: 'Vos préférences de notifications ont été mises à jour.',
        });
      } else {
        throw new Error('Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des paramètres:', error);
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: 'Impossible de sauvegarder les paramètres.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: true }),
      });

      if (response.ok) {
        setNotifications(prev => 
          prev.map(notif => 
            notif.id === notificationId 
              ? { ...notif, isRead: true }
              : notif
          )
        );
      }
    } catch (error) {
      console.error('Erreur lors du marquage comme lu:', error);
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: 'Impossible de marquer la notification comme lue.',
      });
    }
  };

  const handleDeleteNotification = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setNotifications(prev => prev.filter(notif => notif.id !== notificationId));
        addNotification({
          type: 'success',
          title: 'Notification supprimée',
          message: 'La notification a été supprimée.',
        });
      }
    } catch (error) {
      console.error('Erreur lors de la suppression de la notification:', error);
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: 'Impossible de supprimer la notification.',
      });
    }
  };

  const handleClearAllNotifications = async () => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'DELETE',
      });

      if (response.ok) {
        setNotifications([]);
        addNotification({
          type: 'success',
          title: 'Notifications supprimées',
          message: 'Toutes les notifications ont été supprimées.',
        });
      }
    } catch (error) {
      console.error('Erreur lors de la suppression des notifications:', error);
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: 'Impossible de supprimer les notifications.',
      });
    }
  };


  const getNotificationTypeLabel = (type: string) => {
    switch (type) {
      case 'ARTICLE_PUBLISHED':
        return 'Article';
      case 'COMMENT_REPLY':
        return 'Commentaire';
      case 'SECURITY_ALERT':
        return 'Sécurité';
      case 'SYSTEM':
        return 'Système';
      default:
        return 'Notification';
    }
  };

  const getNotificationPriority = (priority: string): { tone: TagTone; text: string } => {
    switch (priority) {
      case 'HIGH':
        return { tone: 'danger', text: 'Haute' };
      case 'MEDIUM':
        return { tone: 'warning', text: 'Moyenne' };
      case 'LOW':
        return { tone: 'info', text: 'Basse' };
      default:
        return { tone: 'outline', text: 'Normale' };
    }
  };


  const isSubscribed = (categoryId: string) => {
    return subscriptions.some(s => s.categoryId === categoryId);
  };

  if (!user) {
    return null;
  }
  const sectionTitle = 'font-semibold';
  const loadingText = 'py-8 text-center text-sm text-[#071A31]/70';

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className={pageTitle}>Notifications</h1>
          <p className={pageLead}>Gérez vos préférences de notifications et abonnements</p>
        </div>
        <div className="rounded-xl border border-[#071A31]/15 bg-white p-6" aria-busy="true">
          <div className="animate-pulse space-y-4">
            <div className="h-4 w-1/4 rounded bg-[#071A31]/10" />
            <div className="h-4 w-1/2 rounded bg-[#071A31]/10" />
            <div className="h-4 w-3/4 rounded bg-[#071A31]/10" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pt-24">
      {/* En-tête */}
      <div>
        <h1 className={pageTitle}>Notifications</h1>
        <p className={pageLead}>
          Gérez vos préférences de notifications et abonnements aux catégories
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Contenu principal */}
        <div className="min-w-0 space-y-6 lg:col-span-2">
          {/* Abonnements aux catégories */}
          <Panel
            title="Abonnements aux catégories"
            description="Choisissez les catégories pour lesquelles vous souhaitez recevoir des notifications"
          >
            <div className="space-y-4">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between gap-4 rounded-lg border border-[#071A31]/15 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold">{category.name}</h3>
                    {category.description && (
                      <p className="mt-1 text-sm text-[#071A31]/70 truncate">{category.description}</p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Tag tone={isSubscribed(category.id) ? 'solid' : 'outline'}>
                        {isSubscribed(category.id) ? 'Abonné' : 'Non abonné'}
                      </Tag>
                      {isSubscribed(category.id) && <Tag tone="soft">Notifications immédiates</Tag>}
                    </div>
                  </div>
                  <Toggle
                    label={`Notifications pour ${category.name}`}
                    checked={isSubscribed(category.id)}
                    onCheckedChange={(enabled) => handleSubscriptionToggle(category.id, enabled)}
                  />
                </div>
              ))}
            </div>
          </Panel>

          {/* Paramètres généraux */}
          <Panel
            title="Paramètres généraux"
            description="Configurez vos préférences de notifications globales"
          >
            {!settings ? (
              <p className={loadingText}>Chargement des paramètres...</p>
            ) : (
              <div className="space-y-6">
                {/* Types de notifications */}
                <div className="space-y-4">
                  <h3 className={sectionTitle}>Types de notifications</h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm">Nouveaux articles</span>
                      <Toggle
                        label="Nouveaux articles"
                        checked={settings.newArticles}
                        onCheckedChange={(value) => handleSettingsChange('newArticles', value)}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm">Réponses aux commentaires</span>
                      <Toggle
                        label="Réponses aux commentaires"
                        checked={settings.commentReplies}
                        onCheckedChange={(value) => handleSettingsChange('commentReplies', value)}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm">Alertes de sécurité</span>
                      <Toggle
                        label="Alertes de sécurité"
                        checked={settings.securityAlerts}
                        onCheckedChange={(value) => handleSettingsChange('securityAlerts', value)}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm">Newsletter</span>
                      <Toggle
                        label="Newsletter"
                        checked={settings.newsletter}
                        onCheckedChange={(value) => handleSettingsChange('newsletter', value)}
                      />
                    </div>
                  </div>
                </div>

                <hr className="border-[#071A31]/15" />

                {/* Méthodes de notification */}
                <div className="space-y-4">
                  <h3 className={sectionTitle}>Méthodes de notification</h3>
                  <p className="text-sm text-[#071A31]/70">
                    Choisissez comment vous souhaitez recevoir vos notifications
                  </p>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm">Notifications sur le site</span>
                      <Toggle
                        label="Notifications sur le site"
                        checked={settings.inAppNotifications}
                        onCheckedChange={(value) => handleSettingsChange('inAppNotifications', value)}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm">Notifications par email</span>
                      <Toggle
                        label="Notifications par email"
                        checked={settings.emailNotifications?.articlePublished || false}
                        onCheckedChange={(value) => handleEmailSettingsChange('articlePublished', value)}
                      />
                    </div>
                  </div>
                  <Callout title="Conseil">
                    Vous pouvez activer les deux méthodes pour recevoir vos notifications à la fois
                    sur le site et par email.
                  </Callout>
                </div>

                <hr className="border-[#071A31]/15" />

                {/* Fréquence des notifications */}
                <div className="space-y-4">
                  <h3 className={sectionTitle}>Fréquence des notifications</h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm">Notifications push</span>
                      <Toggle
                        label="Notifications push"
                        checked={settings.pushNotifications}
                        onCheckedChange={(value) => handleSettingsChange('pushNotifications', value)}
                      />
                    </div>
                  </div>
                </div>

                <hr className="border-[#071A31]/15" />

                {/* Paramètres d'email détaillés */}
                <div className="space-y-4">
                  <h3 className={sectionTitle}>Paramètres d&apos;email détaillés</h3>
                  <p className="text-sm text-[#071A31]/70">
                    Configurez quels types d&apos;emails vous souhaitez recevoir
                  </p>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm">Articles publiés</span>
                      <Toggle
                        label="Articles publiés"
                        checked={settings.emailNotifications?.articlePublished || false}
                        onCheckedChange={(value) => handleEmailSettingsChange('articlePublished', value)}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm">Réponses commentaires</span>
                      <Toggle
                        label="Réponses commentaires"
                        checked={settings.emailNotifications?.commentReply || false}
                        onCheckedChange={(value) => handleEmailSettingsChange('commentReply', value)}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm">Alertes sécurité</span>
                      <Toggle
                        label="Alertes sécurité"
                        checked={settings.emailNotifications?.securityAlert || false}
                        onCheckedChange={(value) => handleEmailSettingsChange('securityAlert', value)}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm">Newsletter</span>
                      <Toggle
                        label="Newsletter"
                        checked={settings.emailNotifications?.newsletter || false}
                        onCheckedChange={(value) => handleEmailSettingsChange('newsletter', value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={handleSaveSettings}
                    disabled={isSaving}
                    className={`${btnPrimary} w-full`}
                  >
                    {isSaving ? 'Sauvegarde...' : 'Sauvegarder les paramètres'}
                  </button>
                  <button
                    type="button"
                    onClick={fetchNotificationData}
                    className={`${btnOutline} w-full`}
                  >
                    Actualiser les paramètres
                  </button>
                </div>
              </div>
            )}
          </Panel>

          {/* Historique des notifications */}
          <Panel
            title="Mes notifications"
            description="Historique de vos notifications reçues"
            action={
              notifications.length > 0 ? (
                <button
                  type="button"
                  onClick={handleClearAllNotifications}
                  className={btnDangerOutline}
                >
                  Effacer tout
                </button>
              ) : undefined
            }
          >
            {notificationsLoading ? (
              <p className={loadingText}>Chargement des notifications...</p>
            ) : notifications.length === 0 ? (
              <div className="py-6 text-center">
                <h3 className="text-lg font-semibold">Aucune notification</h3>
                <p className="mt-1 text-sm text-[#071A31]/70">
                  Vous n&apos;avez pas encore reçu de notifications.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {notifications.map((notification) => {
                  const priority = getNotificationPriority(notification.priority);
                  return (
                    <li
                      key={notification.id}
                      className={`rounded-lg border p-4 ${
                        notification.isRead
                          ? 'border-[#071A31]/10 bg-[#FCFBF8]'
                          : 'border-[#071A31]/30 border-l-4 border-l-[#071A31] bg-white'
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[#071A31]/60">
                            {getNotificationTypeLabel(notification.type)}
                          </p>
                          <div className="mb-1 mt-1 flex flex-wrap items-center gap-2">
                            <h3
                              className={`text-sm ${
                                notification.isRead ? 'font-medium text-[#071A31]/65' : 'font-bold'
                              }`}
                            >
                              {notification.title}
                            </h3>
                            <Tag tone={priority.tone}>{priority.text}</Tag>
                          </div>
                          <p
                            className={`text-sm ${
                              notification.isRead ? 'text-[#071A31]/65' : 'text-[#071A31]'
                            }`}
                          >
                            {notification.message}
                          </p>

                          {/* Lien vers l'article si c'est une notification d'article */}
                          {notification.type === 'ARTICLE_PUBLISHED' && notification.data?.articleUrl && (
                            <div className="mt-2">
                              <a
                                href={notification.data.articleUrl}
                                className={`${textAction} -ml-1 text-[#071A31]`}
                              >
                                Lire l&apos;article
                              </a>
                            </div>
                          )}

                          <p className="mt-2 text-xs text-[#071A31]/60">
                            {new Date(notification.createdAt).toLocaleString('fr-FR', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          {!notification.isRead && (
                            <button
                              type="button"
                              onClick={() => handleMarkAsRead(notification.id)}
                              className={`${textAction} text-[#071A31]`}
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
          </Panel>
        </div>

        {/* Colonne latérale */}
        <div className="min-w-0 space-y-6">
          <Panel title="Résumé" compact>
            <div className="space-y-3">
              <Row label="Catégories abonnées">
                <span className="font-semibold">{subscriptions.length}</span>
              </Row>
              <Row label="Notifications sur le site">
                <span className="font-semibold">
                  {settings ? (settings.inAppNotifications ? 'Activées' : 'Désactivées') : '...'}
                </span>
              </Row>
              <Row label="Notifications par email">
                <span className="font-semibold">
                  {settings?.emailNotifications?.articlePublished ? 'Activées' : 'Désactivées'}
                </span>
              </Row>
              <Row label="Notifications reçues">
                <span className="font-semibold">{notifications.length}</span>
              </Row>
            </div>
          </Panel>

          <Panel title="Conseils" compact>
            <Tips
              items={[
                { text: 'Abonnez-vous aux catégories qui vous intéressent' },
                { text: 'Configurez les heures silencieuses si nécessaire' },
                { text: 'Choisissez la fréquence qui vous convient' },
                { text: 'Désactivez les notifications marketing si non désirées', warning: true },
              ]}
            />
          </Panel>
        </div>
      </div>
    </div>
  );
}