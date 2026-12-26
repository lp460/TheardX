import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Cloud,
  Download,
  Highlighter,
  Languages,
  LockKeyhole,
  Menu,
  MonitorDown,
  Puzzle,
  Share2,
  Smartphone,
  Sparkles,
  UserRound,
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
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" data-provider-logo="google">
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
      width="22"
      height="22"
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
    // Restore deep links (#sur-x-et-reddit, #installation) after async auth check mounts the landing page.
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

  return (
    <div className="min-h-[100dvh] overflow-x-hidden bg-bg text-fg">
      <header className="sticky top-0 z-40 border-b border-line/80 bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
          <a
            href="/"
            aria-label="TheardX"
            className="ts-focus flex shrink-0 items-center gap-2.5 rounded-xl text-[17px] font-semibold tracking-tight text-fg"
          >
            <LogoMark size={28} />
            <span>TheardX</span>
          </a>

          <nav
            className="hidden items-center gap-7 text-[13.5px] font-medium text-muted lg:flex"
            aria-label="Site"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="ts-focus rounded-md px-1 py-1 transition-colors hover:text-fg"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSelector />
            {libraryAvailable ? (
              <a
                className="ts-focus inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-[13px] font-semibold text-accent-fg shadow-sm transition hover:opacity-95 sm:px-4"
                href="/"
                aria-label={t('heroRead')}
              >
                <BookOpen size={15} />
                <span className="hidden min-[375px]:inline">{t('demoOpenShort')}</span>
                <ArrowRight className="hidden sm:block" size={14} />
              </a>
            ) : loginAvailable ? (
              <button
                type="button"
                className="ts-focus inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-[13px] font-semibold text-accent-fg shadow-sm transition hover:opacity-95 sm:px-4"
                onClick={() => signInDialog.current?.showModal()}
                aria-haspopup="dialog"
              >
                <UserRound size={15} />
                <span>{t('demoSignInShort')}</span>
                <ArrowRight className="hidden sm:block" size={14} />
              </button>
            ) : null}
            <button
              type="button"
              aria-label={mobileNavOpen ? t('closeMenu') : t('mobileNav')}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((open) => !open)}
              className="ts-focus inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-muted hover:text-fg lg:hidden"
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileNavOpen ? (
          <nav
            aria-label={t('mobileNav')}
            className="border-t border-line bg-surface px-4 py-3 lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="ts-focus rounded-xl px-3 py-2.5 text-sm font-medium text-fg hover:bg-subtle"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="/privacy"
                onClick={() => setMobileNavOpen(false)}
                className="ts-focus rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-subtle hover:text-fg"
              >
                {t('privacyPolicy')}
              </a>
            </div>
          </nav>
        ) : null}
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-line/70">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_70%_55%_at_50%_-10%,hsl(var(--ts-accent)/0.12),transparent_70%)]"
          />
          <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-8 sm:pb-16 sm:pt-10">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-accent-soft px-3.5 py-1 text-[11.5px] font-semibold text-accent">
                <Sparkles size={13} />
                {t('homeEyebrow')}
              </span>
              <h1 className="mx-auto mt-3 font-serif text-[clamp(2rem,4.4vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-fg">
                {t('heroTitle')}
              </h1>
              <p className="mx-auto mt-3 max-w-2xl text-[14.5px] leading-relaxed text-muted sm:text-[16.5px]">
                {t('heroDescription')}
              </p>
              {status ? (
                <p
                  role="status"
                  className="mt-4 rounded-xl border border-warning/30 bg-warning/10 p-3 text-sm text-fg"
                >
                  {status}
                </p>
              ) : null}
              <div className="mt-5 flex flex-col justify-center gap-2.5 sm:flex-row sm:gap-3">
                {libraryAvailable ? (
                  <a
                    href="/"
                    className="ts-focus inline-flex min-h-11 items-center justify-center gap-2.5 rounded-xl bg-accent px-5 py-3 text-[14px] font-semibold text-accent-fg shadow-sm transition hover:opacity-95"
                  >
                    <BookOpen size={17} /> {t('heroRead')} <ArrowRight size={15} />
                  </a>
                ) : loginAvailable ? (
                  <button
                    type="button"
                    onClick={() => signInDialog.current?.showModal()}
                    className="ts-focus inline-flex min-h-11 items-center justify-center gap-2.5 rounded-xl bg-accent px-5 py-3 text-[14px] font-semibold text-accent-fg shadow-sm transition hover:opacity-95"
                    aria-haspopup="dialog"
                  >
                    <UserRound size={17} /> {t('demoSignInShort')} <ArrowRight size={15} />
                  </button>
                ) : (
                  <span className="inline-flex min-h-11 items-center justify-center gap-2 text-sm text-muted">
                    <Cloud className="animate-pulse" size={17} /> {t('opening')}
                  </span>
                )}
                <a
                  href="#extension"
                  className="ts-focus inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-5 py-3 text-[14px] font-semibold text-fg shadow-sm transition hover:bg-subtle"
                >
                  <Download size={16} />
                  {t('getExtension')}
                </a>
              </div>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11.5px] text-faint">
                <LockKeyhole size={13} />
                {t('demoPrivacyLine')}
              </p>
            </div>

            <div className="mt-7 sm:mt-10">
              <LandingDemo />
            </div>
          </div>
        </section>

        <ExtensionShowcase />

        <section id="decouvrir" className="scroll-mt-20 border-b border-line/70 bg-bg px-4 py-14 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <span className="text-[11.5px] font-semibold uppercase tracking-[.16em] text-accent">
                TheardX
              </span>
              <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight tracking-[-0.025em] text-fg sm:text-[38px]">
                {t('featureSectionTitle')}
              </h2>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-6">
              <article className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-sm md:col-span-3">
                <div className="inline-flex size-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Highlighter size={20} />
                </div>
                <div className="mt-5">
                  <h3 className="text-[17px] font-semibold tracking-tight text-fg">
                    {t('featureAnnotationsTitle')}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">
                    {t('featureAnnotationsBody')}
                  </p>
                </div>
              </article>

              <article className="flex flex-col justify-between rounded-2xl border border-accent/25 bg-accent-soft/45 p-6 shadow-sm md:col-span-3">
                <div className="inline-flex size-10 items-center justify-center rounded-xl bg-surface text-accent shadow-sm">
                  <Languages size={20} />
                </div>
                <div className="mt-5">
                  <h3 className="text-[17px] font-semibold tracking-tight text-fg">
                    {t('featureTranslateTitle')}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">
                    {t('featureTranslateBody')}
                  </p>
                </div>
              </article>

              <article className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-sm md:col-span-2">
                <div className="inline-flex size-10 items-center justify-center rounded-xl bg-subtle text-fg">
                  <Cloud size={20} />
                </div>
                <div className="mt-5">
                  <h3 className="text-[16px] font-semibold tracking-tight text-fg">
                    {t('featureSyncTitle')}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
                    {t('featureSyncBody')}
                  </p>
                </div>
              </article>

              <article className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-sm md:col-span-2">
                <div className="inline-flex size-10 items-center justify-center rounded-xl bg-subtle text-fg">
                  <WifiOff size={20} />
                </div>
                <div className="mt-5">
                  <h3 className="text-[16px] font-semibold tracking-tight text-fg">
                    {t('featureOfflineTitle')}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
                    {t('featureOfflineBody')}
                  </p>
                </div>
              </article>

              <article className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-sm md:col-span-2">
                <div className="inline-flex size-10 items-center justify-center rounded-xl bg-subtle text-fg">
                  <Share2 size={20} />
                </div>
                <div className="mt-5">
                  <h3 className="text-[16px] font-semibold tracking-tight text-fg">
                    {t('featureShareTitle')}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
                    {t('featureShareBody')}
                  </p>
                </div>
              </article>
            </div>

            <div
              id="fonctionnement"
              className="mt-10 rounded-2xl border border-line bg-subtle/60 p-6 sm:p-8"
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <h3 className="font-serif text-[22px] font-semibold tracking-tight text-fg sm:text-[26px]">
                    {t('howTitle')}
                  </h3>
                  <p className="mt-1 text-[14px] text-muted">{t('howSubtitle')}</p>
                </div>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {(
                  [
                    [Puzzle, 'stepOneTitle', 'stepOneBody'],
                    [Check, 'stepTwoTitle', 'stepTwoBody'],
                    [Smartphone, 'stepThreeTitle', 'stepThreeBody'],
                  ] as const
                ).map(([Icon, title, description], index) => (
                  <div
                    key={title}
                    className="flex gap-3.5 rounded-xl border border-line bg-surface p-4"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10.5px] font-semibold uppercase tracking-[.12em] text-faint">
                        0{index + 1}
                      </span>
                      <h4 className="text-[14.5px] font-semibold text-fg">{t(title)}</h4>
                      <p className="mt-1 text-[13px] leading-relaxed text-muted">
                        {t(description)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id="extension"
          className="scroll-mt-20 bg-subtle/45 px-4 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-20"
        >
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="flex flex-col justify-between rounded-2xl border border-accent/25 bg-surface p-6 shadow-sm sm:p-8">
                <div>
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <MonitorDown size={20} />
                  </span>
                  <h2 className="mt-5 font-serif text-[24px] font-semibold leading-tight tracking-tight text-fg sm:text-[28px]">
                    {t('downloadTitle')}
                  </h2>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
                    {t('downloadBody')}
                  </p>
                </div>
                <div className="mt-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      className="ts-focus inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-[14px] font-semibold text-accent-fg shadow-sm transition hover:opacity-95"
                      href={extensionDownload}
                      download="theardx-extension.zip"
                    >
                      <Download size={16} />
                      {t('downloadZip')}
                    </a>
                    <a
                      className="ts-focus inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-bg px-4 py-2.5 text-[14px] font-semibold text-fg transition hover:bg-subtle"
                      href="#installation"
                    >
                      {t('downloadGuide')} <ArrowRight size={15} />
                    </a>
                  </div>
                  <p className="mt-3 text-[12.5px] text-faint">{t('browserCompatibility')}</p>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-8">
                <div>
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-subtle text-fg">
                    <Smartphone size={20} />
                  </span>
                  <h2 className="mt-5 font-serif text-[24px] font-semibold leading-tight tracking-tight text-fg sm:text-[28px]">
                    {t('iphoneTitle')}
                  </h2>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
                    {t('iphoneBody')}
                  </p>
                </div>
                <div className="mt-6 flex items-center gap-2 border-t border-line/70 pt-4 text-[13px] font-medium text-accent">
                  <LockKeyhole size={15} />
                  {t('privacyTitle')}
                </div>
              </div>
            </div>

            <InstallGuide />
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface px-4 py-12 text-sm text-muted sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-fg">
                <LogoMark size={22} /> TheardX
              </span>
              <p className="mt-3 max-w-md text-[13px] leading-relaxed text-muted">
                {t('privacyBody')}
              </p>
            </div>
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[.12em] text-faint">
                {t('footerNav')}
              </h3>
              <ul className="mt-3 space-y-2 text-[13px]">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="ts-focus rounded underline-offset-4 hover:text-fg hover:underline"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[.12em] text-faint">
                {t('footerLegal')}
              </h3>
              <ul className="mt-3 space-y-2 text-[13px]">
                <li>
                  <a
                    className="ts-focus rounded underline-offset-4 hover:text-fg hover:underline"
                    href="/privacy"
                  >
                    {t('privacyPolicy')}
                  </a>
                </li>
                <li>
                  <a
                    className="ts-focus rounded underline-offset-4 hover:text-fg hover:underline"
                    href="https://github.com/lp460/TheardX/issues/new/choose"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t('reportIssue')}
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t border-line/70 pt-6 text-[12px] text-faint">
            {t('footer')}
          </div>
        </div>
      </footer>

      {loginAvailable && !libraryAvailable ? (
        <dialog
          ref={signInDialog}
          aria-labelledby="provider-choice-title"
          aria-describedby="provider-choice-description"
          className="m-auto w-[min(92vw,440px)] max-w-none rounded-2xl border border-line bg-surface p-5 text-fg shadow-float backdrop:bg-black/50 backdrop:backdrop-blur-xs sm:p-7"
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 id="provider-choice-title" className="text-lg font-semibold tracking-tight">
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
              className="ts-focus inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-subtle hover:text-fg"
            >
              <X size={18} />
            </button>
          </div>
          <div className="space-y-3">
            {googleAvailable ? (
              <a
                href="/api/auth/google/login"
                className="ts-focus flex min-h-14 items-center gap-3.5 rounded-xl border border-line bg-bg px-4 py-3 text-[14px] font-semibold text-fg transition hover:border-accent/50 hover:bg-accent-soft/40"
              >
                <GoogleMark />
                <span className="flex-1">{t('signInGoogle')}</span>
                <ArrowRight size={16} className="text-muted" />
              </a>
            ) : null}
            <a
              href="/api/auth/login"
              className="ts-focus flex min-h-14 items-center gap-3.5 rounded-xl border border-line bg-bg px-4 py-3 text-[14px] font-semibold text-fg transition hover:border-accent/50 hover:bg-accent-soft/40"
            >
              <GitHubMark />
              <span className="flex-1">{t('signIn')}</span>
              <ArrowRight size={16} className="text-muted" />
            </a>
          </div>
        </dialog>
      ) : null}
    </div>
  );
}
