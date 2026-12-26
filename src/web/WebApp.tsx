import { useEffect, useState } from 'react';
import {
  Cloud,
  CloudOff,
  Download,
  House,
  LogOut,
  MessageSquareWarning,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { LibraryApp } from '@/library/LibraryApp';
import { LogoMark } from '@/components/Logo';
import { Button } from '@/components/ui/Button';
import { exportLibrary } from '@/storage/backup';
import { downloadFile } from '@/utils/download';
import { isoDay } from '@/utils/format';
import { loadSettings } from '@/settings/store';
import {
  resetLocalAccountForSwitch,
  resolveWebAuth,
  signOut,
  type WebAuth,
} from './auth';
import {
  getSyncState,
  setWebPassphrase,
  startWebSync,
  subscribeSync,
  syncWebNow,
  type WebSyncState,
} from './sync';
import { LandingPage } from './LandingPage';
import { LanguageSelector, useWebI18n } from './i18n';

export function WebApp() {
  const { t } = useWebI18n();
  const [auth, setAuth] = useState<WebAuth>({
    phase: 'loading',
    login: null,
    provider: null,
    accountId: null,
  });
  const [sync, setSync] = useState<WebSyncState>(getSyncState);
  const [error, setError] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [switchingAccount, setSwitchingAccount] = useState(false);

  useEffect(() => {
    void resolveWebAuth().then(setAuth);
  }, []);
  useEffect(() => subscribeSync(setSync), []);
  useEffect(
    () =>
      auth.login && auth.accountId && auth.provider
        ? startWebSync({
            login: auth.login,
            provider: auth.provider,
            accountId: auth.accountId,
          })
        : undefined,
    [auth.accountId, auth.login, auth.provider],
  );
  useEffect(() => {
    const update = () => void resolveWebAuth().then(setAuth);
    window.addEventListener('online', update);
    return () => window.removeEventListener('online', update);
  }, []);

  if (auth.phase === 'loading') return <LandingPage status={t('opening')} loginAvailable={false} />;
  if (auth.phase === 'account-mismatch') {
    const providerLabel = auth.incomingProvider === 'google' ? 'Google' : 'GitHub';
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-bg px-4 py-12 text-fg">
        <div className="w-full max-w-lg rounded-2xl border border-line bg-surface p-6 shadow-pop sm:p-8">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-fg">
            <LogoMark size={24} />
            <span>TheardX</span>
          </div>
          <h1 className="mt-5 text-xl font-semibold tracking-tight text-fg">
            Changer de compte sur cet appareil ?
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-muted">
            Ce navigateur contient déjà une copie locale liée à{' '}
            <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-xs text-fg">
              {auth.previousAccount}
            </code>
            . Vous venez de vous connecter avec {providerLabel} (
            <strong className="font-medium text-fg">{auth.incomingLogin}</strong>).
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-muted">
            Pour éviter de mélanger deux comptes, vous pouvez soit vider la copie locale de ce
            navigateur (vos sauvegardes sur l’ancien compte restent intactes) afin d’ouvrir votre
            bibliothèque {providerLabel}, soit vous déconnecter.
          </p>
          {error ? (
            <p role="status" className="mt-3 text-xs text-danger">
              {error}
            </p>
          ) : null}
          <div className="mt-6 flex flex-col gap-2.5">
            <Button
              disabled={switchingAccount}
              loading={switchingAccount}
              onClick={() => {
                setSwitchingAccount(true);
                setError('');
                void resetLocalAccountForSwitch()
                  .then(() => resolveWebAuth())
                  .then(setAuth)
                  .catch((e) => setError(String(e)))
                  .finally(() => setSwitchingAccount(false));
              }}
            >
              Basculer sur {auth.incomingLogin} ({providerLabel})
            </Button>
            <Button
              variant="outline"
              disabled={switchingAccount}
              onClick={() => {
                setError('');
                void loadSettings()
                  .then((settings) => exportLibrary({ includeMedia: false, settings, appVersion: 'web' }))
                  .then((backup) =>
                    downloadFile(
                      JSON.stringify(backup, null, 2),
                      `theardx-sauvegarde-${isoDay()}.json`,
                      'application/json',
                    ),
                  )
                  .catch((e) => setError(String(e)));
              }}
            >
              <Download size={15} /> Exporter la copie locale avant (JSON)
            </Button>
            <Button
              variant="ghost"
              disabled={switchingAccount}
              onClick={() => {
                void signOut()
                  .then(() => {
                    location.href = '/';
                  })
                  .catch((e) => setError(String(e)));
              }}
            >
              <LogOut size={15} /> {t('signOut')}
            </Button>
          </div>
        </div>
      </div>
    );
  }
  if (!auth.login) return <LandingPage loginAvailable />;
  if (new URLSearchParams(location.search).has('home'))
    return <LandingPage loginAvailable={false} libraryAvailable />;

  return (
    <div className="flex h-[100dvh] flex-col bg-bg text-fg">
      <header className="flex min-h-14 items-center justify-between gap-2 border-b border-line bg-surface px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 text-[13px] text-muted">
          {auth.phase === 'offline' ? (
            <WifiOff size={14} />
          ) : sync.phase === 'error' ? (
            <CloudOff size={14} />
          ) : (
            <Cloud size={14} />
          )}
          <span className="max-w-[24vw] truncate font-medium sm:max-w-none">{auth.login}</span>
          <span className="hidden text-xs sm:inline">
            ·{' '}
            {auth.phase === 'offline'
              ? t('offline')
              : sync.phase === 'running'
                ? t('syncing')
                : sync.phase === 'needs-passphrase'
                  ? t('passphrase')
                  : sync.phase === 'error'
                    ? t('syncError')
                    : t('localLibrary')}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <a
            href="/?home=1"
            className="ts-focus inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-fg"
            aria-label={t('home')}
            title={t('home')}
          >
            <House size={19} />
          </a>
          <a
            href="https://github.com/lp460/TheardX/issues/new/choose"
            target="_blank"
            rel="noopener noreferrer"
            className="ts-focus inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-fg"
            aria-label={t('reportIssue')}
            title={t('reportIssue')}
          >
            <MessageSquareWarning size={18} />
          </a>
          <LanguageSelector />
          <Button
            size="icon-sm"
            className="max-sm:h-10 max-sm:w-10"
            variant="ghost"
            aria-label={t('syncNow')}
            disabled={auth.phase === 'offline' || sync.phase === 'running'}
            onClick={() => void syncWebNow()}
          >
            <RefreshCw size={18} className={sync.phase === 'running' ? 'animate-spin' : ''} />
          </Button>
          <Button
            size="icon-sm"
            className="max-sm:h-10 max-sm:w-10"
            variant="ghost"
            aria-label={t('signOut')}
            onClick={() => {
              void signOut()
                .then(() => {
                  location.href = '/';
                })
                .catch((e) => setError(String(e)));
            }}
          >
            <LogOut size={18} />
          </Button>
        </div>
      </header>
      {sync.phase === 'needs-passphrase' || sync.phase === 'error' || error ? (
        <div className="border-b border-warning/30 bg-subtle px-3 py-3 text-center text-xs text-fg">
          <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-3">
            <p role="status">{error || sync.error}</p>
            {sync.phase === 'error' &&
            /expirée|révoquée|Connexion requise|refuse l’accès/i.test(sync.error) ? (
              <a
                href={auth.provider === 'google' ? '/api/auth/google/login' : '/api/auth/login'}
                className="ts-focus inline-flex h-8 items-center rounded-lg bg-fg px-3 text-xs font-medium text-bg hover:opacity-90"
              >
                {auth.provider === 'google' ? t('signInGoogle') : t('signIn')}
              </a>
            ) : null}
          </div>
          {sync.phase === 'needs-passphrase' ? (
            <form
              className="mx-auto mt-2 flex max-w-md gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                setWebPassphrase(passphrase);
                setPassphrase('');
              }}
            >
              <label htmlFor="web-passphrase" className="sr-only">
                {t('encryptedLibrary')}
              </label>
              <input
                id="web-passphrase"
                required
                minLength={8}
                type="password"
                autoComplete="off"
                value={passphrase}
                onChange={(event) => setPassphrase(event.target.value)}
                placeholder={t('encryptedLibrary')}
                className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 text-fg"
              />
              <Button type="submit" size="sm">
                {t('unlock')}
              </Button>
            </form>
          ) : null}
        </div>
      ) : null}
      <div className="min-h-0 flex-1">
        <LibraryApp />
      </div>
    </div>
  );
}
