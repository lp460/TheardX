import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Cloud,
  Download,
  Highlighter,
  Languages,
  Layers3,
  LockKeyhole,
  Menu,
  Share2,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { LogoMark } from '@/components/Logo';
import { LanguageSelector, useWebI18n } from './i18n';
import { LandingDemo } from './LandingDemo';
import { InstallGuide } from './InstallGuide';
import { ExtensionShowcase } from './ExtensionShowcase';

const extensionDownload = '/downloads/threadshelf-extension.zip';

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" data-provider-logo="google">
      <path
        fill="#4285F4"
        d="M21.35 12.23c0-.71-.06-1.37-.17-2H12v3.79h5.25a4.5 4.5 0 0 1-1.95 2.95v2.49h3.16c1.85-1.7 2.89-4.2 2.89-7.23Z"
      />
      <path
        fill="#34A853"
        d="M12 21.6c2.6 0 4.78-.86 6.37-2.34l-3.16-2.49c-.88.6-2 1-3.21 1-2.47 0-4.57-1.67-5.32-3.92H3.43v2.55A9.6 9.6 0 0 0 12 21.6Z"
      />
      <path
        fill="#FBBC05"
        d="M6.68 13.85a5.77 5.77 0 0 1 0-3.7V7.6H3.43a9.6 9.6 0 0 0 0 8.8l3.25-2.55Z"
      />
      <path
        fill="#EA4335"
        d="M12 6.23c1.37 0 2.6.47 3.57 1.4l2.83-2.83A9.18 9.18 0 0 0 12 2.4a9.6 9.6 0 0 0-8.57 5.2l3.25 2.55c.75-2.25 2.85-3.92 5.32-3.92Z"
      />
    </svg>
  );
}

function GitHubMark() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="20"
      height="20"
      aria-hidden="true"
      fill="currentColor"
      data-provider-logo="github"
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

export function LandingPage({
  status,
  loginAvailable,
  libraryAvailable = false,
}: {
  status?: string;
  loginAvailable: boolean;
  libraryAvailable?: boolean;
}) {
  const { t } = useWebI18n();
  const [googleAvailable, setGoogleAvailable] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const signInDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!loginAvailable) return;
    void fetch('/api/auth/providers', { cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : {}))
      .then((data: { google?: boolean }) => setGoogleAvailable(data.google === true))
      .catch(() => undefined);
  }, [loginAvailable]);

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const frame = window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const navItems = [
    { href: '#apercu', label: t('demoDiscover') },
    { href: '#sur-x-et-reddit', label: 'X & Reddit' },
    { href: '#decouvrir', label: t('navFeatures') },
    { href: '#extension', label: t('getExtension') },
  ];

  const capabilities = [
    [Highlighter, 'featureAnnotationsTitle', 'featureAnnotationsBody'],
    [Languages, 'featureTranslateTitle', 'featureTranslateBody'],
    [Cloud, 'featureSyncTitle', 'featureSyncBody'],
    [WifiOff, 'featureOfflineTitle', 'featureOfflineBody'],
    [Share2, 'featureShareTitle', 'featureShareBody'],
    [Layers3, 'stepTwoTitle', 'stepTwoBody'],
  ] as const;

  return (
    <div className="min-h-[100dvh] overflow-x-hidden bg-bg text-fg antialiased">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <a
            href="/"
            aria-label="TheardX"
            className="ts-focus flex shrink-0 items-center gap-2 rounded-md text-[15px] font-semibold tracking-tight text-fg"
          >
            <LogoMark size={24} />
            <span>TheardX</span>
          </a>

          <nav
            className="hidden items-center gap-6 text-[13px] font-medium text-muted lg:flex"
            aria-label="Site"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="ts-focus rounded px-1 py-1 transition-colors hover:text-fg"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSelector />
            {libraryAvailable ? (
              <a
                className="ts-focus inline-flex h-9 items-center gap-1.5 rounded-lg bg-fg px-3.5 text-[13px] font-medium text-bg transition hover:opacity-90"
                href="/"
                aria-label={t('heroRead')}
              >
                <BookOpen size={14} />
                <span className="hidden min-[375px]:inline">{t('demoOpenShort')}</span>
              </a>
            ) : loginAvailable ? (
              <button
                type="button"
                className="ts-focus inline-flex h-9 items-center gap-1.5 rounded-lg bg-fg px-3.5 text-[13px] font-medium text-bg transition hover:opacity-90"
                onClick={() => signInDialog.current?.showModal()}
                aria-haspopup="dialog"
              >
                <span>{t('demoSignInShort')}</span>
                <ArrowRight className="hidden sm:block" size={14} />
              </button>
            ) : null}
            <button
              type="button"
              aria-label={mobileNavOpen ? t('closeMenu') : t('mobileNav')}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((open) => !open)}
              className="ts-focus inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted hover:text-fg lg:hidden"
            >
              {mobileNavOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>

        {mobileNavOpen ? (
          <nav
            aria-label={t('mobileNav')}
            className="border-t border-line bg-surface px-4 py-2.5 lg:hidden"
          >
            <div className="mx-auto flex max-w-6xl flex-col gap-0.5">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="ts-focus rounded-lg px-2.5 py-2 text-[13.5px] font-medium text-fg hover:bg-subtle"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="/privacy"
                onClick={() => setMobileNavOpen(false)}
                className="ts-focus rounded-lg px-2.5 py-2 text-[13.5px] font-medium text-muted hover:bg-subtle hover:text-fg"
              >
                {t('privacyPolicy')}
              </a>
            </div>
          </nav>
        ) : null}
      </header>

      <main>
        <section className="border-b border-line">
          <div className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-12">
            <div className="grid items-end gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <h1 className="text-[clamp(1.95rem,4vw,3.15rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-fg">
                  {t('heroTitle')}
                </h1>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-[16.5px]">
                  {t('heroDescription')}
                </p>
              </div>

              <div className="flex flex-col gap-2.5 lg:col-span-4 lg:items-end">
                <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
                  {libraryAvailable ? (
                    <a
                      href="/"
                      className="ts-focus inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-fg px-4 text-[13.5px] font-medium text-bg transition hover:opacity-90"
                    >
                      {t('heroRead')}
                      <ArrowRight size={14} />
                    </a>
                  ) : loginAvailable ? (
                    <button
                      type="button"
                      onClick={() => signInDialog.current?.showModal()}
                      className="ts-focus inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-fg px-4 text-[13.5px] font-medium text-bg transition hover:opacity-90"
                      aria-haspopup="dialog"
                    >
                      {t('demoSignInShort')}
                      <ArrowRight size={14} />
                    </button>
                  ) : (
                    <span className="inline-flex h-10 items-center gap-2 text-sm text-muted">
                      <Cloud className="animate-pulse" size={16} /> {t('opening')}
                    </span>
                  )}
                  <a
                    href="#extension"
                    className="ts-focus inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 text-[13.5px] font-medium text-fg transition hover:bg-subtle"
                  >
                    <Download size={14} />
                    {t('getExtension')}
                  </a>
                </div>
                <p className="flex items-center gap-1.5 text-[11.5px] text-faint lg:text-right">
                  <LockKeyhole size={12} className="shrink-0" />
                  <span>{t('demoPrivacyLine')}</span>
                </p>
              </div>
            </div>

            {status ? (
              <p
                role="status"
                className="mt-5 rounded-lg border border-warning/30 bg-warning/10 px-3.5 py-2.5 text-sm text-fg"
              >
                {status}
              </p>
            ) : null}

            <div className="mt-7 sm:mt-9">
              <LandingDemo />
            </div>
          </div>
        </section>

        <section id="decouvrir" className="scroll-mt-16 border-b border-line bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <h2 className="max-w-xl text-[24px] font-semibold leading-tight tracking-[-0.025em] text-fg sm:text-[30px]">
                {t('featureSectionTitle')}
              </h2>
              <p className="max-w-sm text-[13.5px] leading-relaxed text-muted">
                {t('howSubtitle')}
              </p>
            </div>

            <div className="mt-8 grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
              {capabilities.map(([Icon, title, description]) => (
                <article
                  key={title}
                  className="border-b border-line py-6 sm:pr-6 lg:border-r lg:px-6 lg:first:pl-0 lg:[&:nth-child(3n)]:border-r-0 lg:[&:nth-child(3n+1)]:pl-0"
                >
                  <div className="flex items-center gap-2 text-[14.5px] font-semibold text-fg">
                    <Icon size={15} className="shrink-0 text-muted" />
                    <h3>{t(title)}</h3>
                  </div>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{t(description)}</p>
                </article>
              ))}
            </div>

            <div id="fonctionnement" className="mt-10 grid gap-6 md:grid-cols-3">
              {(
                [
                  ['01', 'stepOneTitle', 'stepOneBody'],
                  ['02', 'stepTwoTitle', 'stepTwoBody'],
                  ['03', 'stepThreeTitle', 'stepThreeBody'],
                ] as const
              ).map(([num, title, description]) => (
                <div key={title} className="flex gap-3">
                  <span className="font-mono text-[12px] font-medium text-faint">{num}</span>
                  <div>
                    <h3 className="text-[14px] font-semibold text-fg">{t(title)}</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">{t(description)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <ExtensionShowcase />

        <section id="extension" className="scroll-mt-16 bg-bg px-4 py-14 sm:px-6 sm:py-18">
          <div className="mx-auto max-w-6xl space-y-6">
            <div className="grid divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface lg:grid-cols-2 lg:divide-x lg:divide-y-0">
              <div className="flex flex-col justify-between p-6 sm:p-8">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-faint">
                    Desktop · Chromium
                  </span>
                  <h2 className="mt-2 text-[22px] font-semibold leading-snug tracking-[-0.02em] text-fg sm:text-[24px]">
                    {t('downloadTitle')}
                  </h2>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-muted">
                    {t('downloadBody')}
                  </p>
                </div>
                <div className="mt-6">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      className="ts-focus inline-flex h-10 items-center gap-2 rounded-lg bg-fg px-4 text-[13.5px] font-medium text-bg transition hover:opacity-90"
                      href={extensionDownload}
                      download="theardx-extension.zip"
                    >
                      <Download size={15} />
                      {t('downloadZip')}
                    </a>
                    <a
                      className="ts-focus inline-flex h-10 items-center gap-1.5 rounded-lg border border-line bg-bg px-4 text-[13.5px] font-medium text-fg transition hover:bg-subtle"
                      href="#installation"
                    >
                      {t('downloadGuide')} <ArrowRight size={14} />
                    </a>
                  </div>
                  <p className="mt-3 text-[12px] text-faint">{t('browserCompatibility')}</p>
                </div>
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-faint">
                    <Smartphone size={12} /> iOS · Safari PWA
                  </span>
                  <h2 className="mt-2 text-[22px] font-semibold leading-snug tracking-[-0.02em] text-fg sm:text-[24px]">
                    {t('iphoneTitle')}
                  </h2>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-muted">
                    {t('iphoneBody')}
                  </p>
                </div>
                <div className="mt-6 flex items-center gap-2 border-t border-line pt-4 text-[12.5px] text-muted">
                  <LockKeyhole size={14} className="shrink-0 text-faint" />
                  <span>{t('privacyTitle')}</span>
                </div>
              </div>
            </div>

            <InstallGuide />
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface px-4 py-10 text-[13px] text-muted sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="max-w-md">
            <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-fg">
              <LogoMark size={20} /> TheardX
            </span>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{t('privacyBody')}</p>
            <p className="mt-3 text-[11.5px] text-faint">{t('footer')}</p>
          </div>
          <div className="flex gap-10 text-[12.5px]">
            <div>
              <h3 className="font-medium text-fg">{t('footerNav')}</h3>
              <ul className="mt-2 space-y-1.5">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className="ts-focus hover:text-fg hover:underline">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-fg">{t('footerLegal')}</h3>
              <ul className="mt-2 space-y-1.5">
                <li>
                  <a href="/privacy" className="ts-focus hover:text-fg hover:underline">
                    {t('privacyPolicy')}
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/lp460/TheardX/issues/new/choose"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ts-focus hover:text-fg hover:underline"
                  >
                    {t('reportIssue')}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>

      {loginAvailable && !libraryAvailable ? (
        <dialog
          ref={signInDialog}
          aria-labelledby="provider-choice-title"
          aria-describedby="provider-choice-description"
          className="m-auto w-[min(92vw,420px)] max-w-none rounded-xl border border-line bg-surface p-5 text-fg shadow-float backdrop:bg-black/45 sm:p-6"
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 id="provider-choice-title" className="text-[17px] font-semibold tracking-tight">
                {t('demoSignInShort')}
              </h2>
              <p
                id="provider-choice-description"
                className="mt-1 text-[13px] leading-relaxed text-muted"
              >
                {t('signInHint')}
              </p>
            </div>
            <button
              type="button"
              aria-label={t('dialogClose')}
              onClick={() => signInDialog.current?.close()}
              className="ts-focus inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-fg"
            >
              <X size={17} />
            </button>
          </div>
          <div className="space-y-2.5">
            {googleAvailable ? (
              <a
                href="/api/auth/google/login"
                className="ts-focus flex min-h-12 items-center gap-3 rounded-lg border border-line bg-bg px-3.5 py-2.5 text-[13.5px] font-medium text-fg transition hover:border-fg/30 hover:bg-subtle"
              >
                <GoogleMark />
                <span className="flex-1">{t('signInGoogle')}</span>
                <ArrowRight size={15} className="text-muted" />
              </a>
            ) : null}
            <a
              href="/api/auth/login"
              className="ts-focus flex min-h-12 items-center gap-3 rounded-lg border border-line bg-bg px-3.5 py-2.5 text-[13.5px] font-medium text-fg transition hover:border-fg/30 hover:bg-subtle"
            >
              <GitHubMark />
              <span className="flex-1">{t('signIn')}</span>
              <ArrowRight size={15} className="text-muted" />
            </a>
          </div>
        </dialog>
      ) : null}
    </div>
  );
}
