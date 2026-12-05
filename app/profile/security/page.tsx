'use client';

import { useState, useEffect } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/lib/hooks/useAuth';
import { useNotifications } from '@/lib/contexts/NotificationContext';
import {
  Panel,
  Tag,
  Callout,
  Tips,
  Row,
  btnPrimary,
  btnOutline,
  btnDanger,
  btnDangerOutline,
  textAction,
  field,
  label,
  pageTitle,
  pageLead,
} from '@/components/profile-ui';

interface TwoFactorSession {
  id: string;
  sessionId: string;
  deviceName: string;
  ip: string;
  lastUsed: string;
  expiresAt: string;
  isActive: boolean;
}

export default function SecurityPage() {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSettingUp, setIsSettingUp] = useState(false);
  
  const [sessions, setSessions] = useState<TwoFactorSession[]>([]);
  const [currentPassword, setCurrentPassword] = useState('');

  useEffect(() => {
    if (user) {
      const enabled = user.twoFactorEnabled || false;
      setTwoFactorEnabled(enabled);
      console.log('🔐 [SECURITY] 2FA status:', enabled);
      fetchSecurityData();
    }
  }, [user]);

  const fetchSecurityData = async () => {
    try {
      const response = await fetch('/api/profile/security/sessions');
      if (response.ok) {
        const sessionsData = await response.json();
        setSessions(sessionsData);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des sessions:', error);
    }
  };

  const handleEnable2FA = async () => {
    if (!currentPassword) {
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: 'Veuillez entrer votre mot de passe actuel.',
      });
      return;
    }

    setIsSettingUp(true);
    try {
      const response = await fetch('/api/profile/security/2fa/enable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword }),
      });

      if (response.ok) {
        // Mettre à jour l'état local immédiatement
        setTwoFactorEnabled(true);
        addNotification({
          type: 'success',
          title: '2FA activée',
          message: 'Un code de vérification a été envoyé à votre email.',
        });
        setCurrentPassword('');
        
        // Envoyer automatiquement le code de vérification
        try {
          const codeResponse = await fetch('/api/profile/security/2fa/send-code', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'SETUP' })
          });
          
          if (codeResponse.ok) {
            addNotification({
              type: 'success',
              title: 'Code envoyé',
              message: 'Le code de vérification a été envoyé à votre email.',
            });
          } else {
            addNotification({
              type: 'warning',
              title: 'Code non envoyé',
              message: 'La 2FA est activée mais le code n\'a pas pu être envoyé. Vérifiez votre email ou réessayez.',
            });
          }
        } catch (codeError) {
          console.error('Erreur lors de l\'envoi du code:', codeError);
          addNotification({
            type: 'warning',
            title: 'Code non envoyé',
            message: 'La 2FA est activée mais le code n\'a pas pu être envoyé. Vérifiez votre email ou réessayez.',
          });
        }
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Erreur lors de l\'activation');
      }
    } catch (error) {
      console.error('Erreur lors de l\'activation de la 2FA:', error);
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: error instanceof Error ? error.message : 'Impossible d\'activer la 2FA.',
      });
      // Remettre isSettingUp à false seulement en cas d'erreur
      setIsSettingUp(false);
    }
    // Ne pas remettre isSettingUp à false en cas de succès pour garder le formulaire de vérification
  };

  const handleVerify2FA = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: 'Veuillez entrer un code de vérification à 6 chiffres.',
      });
      return;
    }

    setIsVerifying(true);
    try {
      const response = await fetch('/api/profile/security/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: verificationCode }),
      });

      if (response.ok) {
        setTwoFactorEnabled(true);
        setVerificationCode('');
        setIsSettingUp(false); // Remettre isSettingUp à false après vérification réussie
        addNotification({
          type: 'success',
          title: '2FA activée',
          message: 'L\'authentification à deux facteurs est maintenant active sur votre compte.',
        });
        // Mettre à jour les données utilisateur localement
        if (user) {
          user.twoFactorEnabled = true;
        }
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Code de vérification incorrect');
      }
    } catch (error) {
      console.error('Erreur lors de la désactivation de la 2FA:', error);
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: error instanceof Error ? error.message : 'Code de vérification incorrect.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDisable2FA = async () => {
    if (!currentPassword) {
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: 'Veuillez entrer votre mot de passe actuel.',
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/profile/security/2fa/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword }),
      });

      if (response.ok) {
        setTwoFactorEnabled(false);
        setCurrentPassword('');
        addNotification({
          type: 'success',
          title: '2FA désactivée',
          message: 'L\'authentification à deux facteurs a été désactivée.',
        });
        // Mettre à jour les données utilisateur localement
        if (user) {
          user.twoFactorEnabled = false;
        }
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Erreur lors de la désactivation');
      }
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: error instanceof Error ? error.message : 'Impossible de désactiver la 2FA.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    try {
      const response = await fetch(`/api/profile/security/sessions/${sessionId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSessions(prev => prev.filter(s => s.id !== sessionId));
        addNotification({
          type: 'success',
          title: 'Session révoquée',
          message: 'La session a été révoquée avec succès.',
        });
      } else {
        throw new Error('Erreur lors de la révocation');
      }
    } catch (error) {
      console.error('Erreur lors de la révocation de la session:', error);
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: 'Impossible de révoquer la session.',
      });
    }
  };

  const handleRevokeAllSessions = async () => {
    try {
      const response = await fetch('/api/profile/security/sessions', {
        method: 'DELETE',
      });

      if (response.ok) {
        setSessions([]);
        addNotification({
          type: 'success',
          title: 'Sessions révoquées',
          message: 'Toutes les sessions ont été révoquées.',
        });
      } else {
        throw new Error('Erreur lors de la révocation');
      }
    } catch (error) {
      console.error('Erreur lors de la révocation des sessions:', error);
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: 'Impossible de révoquer toutes les sessions.',
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!user) {
    return null;
  }


  const passwordField = (id: string) => (
    <div>
      <label htmlFor={id} className={label}>
        Mot de passe actuel
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="Entrez votre mot de passe actuel"
          autoComplete="current-password"
          className={`${field} pr-12`}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded p-2 text-[#071A31]/70 transition hover:text-[#071A31] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#071A31]"
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );

  const resendCode = async () => {
    try {
      const response = await fetch('/api/profile/security/2fa/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'SETUP' }),
      });

      if (response.ok) {
        addNotification({
          type: 'success',
          title: 'Code renvoyé',
          message: 'Un nouveau code de vérification a été envoyé à votre email.',
        });
      } else {
        throw new Error("Erreur lors de l'envoi");
      }
    } catch (error) {
      console.error("Erreur lors de l'envoi du code:", error);
      addNotification({
        type: 'error',
        title: 'Erreur',
        message: 'Impossible de renvoyer le code. Veuillez réessayer.',
      });
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pt-24">
      {/* En-tête */}
      <div>
        <h1 className={pageTitle}>Sécurité</h1>
        <p className={pageLead}>
          Gérez la sécurité de votre compte et l&apos;authentification à deux facteurs
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Contenu principal */}
        <div className="min-w-0 space-y-6 lg:col-span-2">
          {/* Authentification à deux facteurs */}
          <Panel
            title="Authentification à deux facteurs (2FA)"
            description="Ajoutez une couche de sécurité supplémentaire à votre compte"
          >
            <div className="space-y-6">
              {/* Statut actuel */}
              <div className="flex flex-col gap-3 rounded-lg border border-[#071A31]/15 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-semibold">
                    {twoFactorEnabled ? '2FA activée' : '2FA non activée'}
                  </h3>
                  <p className="text-sm text-[#071A31]/70">
                    {twoFactorEnabled
                      ? "Votre compte est protégé par l'authentification à deux facteurs"
                      : 'Activez la 2FA pour sécuriser votre compte'}
                  </p>
                </div>
                <Tag tone={twoFactorEnabled ? 'success' : 'warning'}>
                  {twoFactorEnabled ? 'Sécurisé' : 'Non sécurisé'}
                </Tag>
              </div>

              {!twoFactorEnabled ? (
                /* Configuration de la 2FA */
                <div className="space-y-4">
                  {passwordField('currentPassword')}

                  <button
                    type="button"
                    onClick={handleEnable2FA}
                    disabled={isSettingUp || !currentPassword}
                    className={`${btnPrimary} w-full`}
                  >
                    {isSettingUp ? 'Activation...' : 'Activer la 2FA'}
                  </button>

                  <Callout title="Comment fonctionne la 2FA ?">
                    Un code de vérification à 6 chiffres sera envoyé à votre email à chaque connexion.
                  </Callout>
                </div>
              ) : (
                /* Désactivation de la 2FA */
                <div className="space-y-4">
                  {passwordField('disablePassword')}

                  <button
                    type="button"
                    onClick={handleDisable2FA}
                    disabled={isLoading || !currentPassword}
                    className={`${btnDanger} w-full`}
                  >
                    {isLoading ? 'Désactivation...' : 'Désactiver la 2FA'}
                  </button>

                  <Callout tone="warning" title="Attention">
                    Désactiver la 2FA réduira la sécurité de votre compte.
                  </Callout>
                </div>
              )}

              {/* Vérification du code (si en cours d'activation) */}
              {isSettingUp && (
                <div className="space-y-4 rounded-lg border border-[#071A31]/15 bg-[#FCFBF8] p-4 sm:p-5">
                  <h3 className="font-semibold">Vérification du code</h3>
                  <p className="text-sm text-[#071A31]/70">
                    Un code de vérification à 6 chiffres a été envoyé à votre email.
                  </p>
                  <div>
                    <label htmlFor="verificationCode" className={label}>
                      Code de vérification
                    </label>
                    <input
                      id="verificationCode"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      placeholder="000000"
                      maxLength={6}
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      className={`${field} mt-2 text-center text-lg tracking-[0.4em]`}
                    />
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleVerify2FA}
                      disabled={isVerifying || verificationCode.length !== 6}
                      className={`${btnPrimary} flex-1`}
                    >
                      {isVerifying ? 'Vérification...' : 'Vérifier et activer'}
                    </button>
                    <button type="button" onClick={resendCode} className={btnOutline}>
                      Renvoyer le code
                    </button>
                  </div>
                  <p className="text-center text-xs text-[#071A31]/65">
                    Vous n&apos;avez pas reçu le code ? Utilisez « Renvoyer le code ».
                  </p>
                </div>
              )}
            </div>
          </Panel>

          {/* Sessions actives */}
          <Panel title="Sessions actives" description="Gérez vos sessions de connexion actives">
            {sessions.length === 0 ? (
              <div className="py-6 text-center">
                <h3 className="text-lg font-semibold">Aucune session active</h3>
                <p className="mt-1 text-sm text-[#071A31]/70">
                  Vous n&apos;avez pas de sessions de connexion actives.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex flex-col gap-3 rounded-lg border border-[#071A31]/15 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{session.deviceName || 'Appareil inconnu'}</h3>
                        {session.isActive && <Tag tone="success">Active</Tag>}
                      </div>
                      <div className="space-y-1 text-sm text-[#071A31]/70">
                        <p>IP : {session.ip}</p>
                        <p>Dernière utilisation : {formatDate(session.lastUsed)}</p>
                        <p>Expire le : {formatDate(session.expiresAt)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRevokeSession(session.id)}
                      className={btnDangerOutline}
                    >
                      Révoquer
                    </button>
                  </div>
                ))}

                <div className="border-t border-[#071A31]/15 pt-4">
                  <button
                    type="button"
                    onClick={handleRevokeAllSessions}
                    className={`${btnDangerOutline} w-full`}
                  >
                    Révoquer toutes les sessions
                  </button>
                </div>
              </div>
            )}
          </Panel>
        </div>

        {/* Colonne latérale */}
        <div className="min-w-0 space-y-6">
          <Panel title="Statut de sécurité" compact>
            <div className="space-y-3">
              <Row label="2FA activée">
                <Tag tone={twoFactorEnabled ? 'solid' : 'outline'}>
                  {twoFactorEnabled ? 'Oui' : 'Non'}
                </Tag>
              </Row>
              <Row label="Sessions actives">
                <span className="font-semibold">{sessions.length}</span>
              </Row>
              <Row label="Dernière connexion">
                <span className="text-xs text-[#071A31]/70">
                  {user.lastLoginAt ? formatDate(user.lastLoginAt) : 'Jamais'}
                </span>
              </Row>
            </div>
          </Panel>

          <Panel title="Conseils de sécurité" compact>
            <Tips
              items={[
                { text: 'Activez la 2FA pour une sécurité maximale' },
                { text: 'Révoquez les sessions non utilisées' },
                { text: 'Utilisez un mot de passe fort et unique' },
                { text: 'Ne partagez jamais vos codes 2FA', warning: true },
              ]}
            />
          </Panel>

          <Panel title="Actions rapides" compact>
            <button type="button" onClick={fetchSecurityData} className={`${btnOutline} w-full`}>
              Actualiser les sessions
            </button>
          </Panel>
        </div>
      </div>
    </div>
  );
}