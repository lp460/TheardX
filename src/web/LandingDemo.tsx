import { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Folder,
  Grid2X2,
  ImageOff,
  List,
  Menu,
  Search,
  Star,
  X,
} from 'lucide-react';
import { LogoMark } from '@/components/Logo';
import { useWebI18n, type WebLanguage } from './i18n';
import { LandingReader } from './LandingReader';
import { realExamples, type PublicExample } from './realExamples';

const entries = realExamples;
const categoryKeys = ['IA', '3D', 'outil', 'design'] as const;

function categoryLabel(cat: string, locale: WebLanguage): string {
  const table: Record<string, Record<WebLanguage, string>> = {
    IA: { fr: 'IA', en: 'AI', es: 'IA' },
    '3D': { fr: '3D', en: '3D', es: '3D' },
    outil: { fr: 'Outil', en: 'Tools', es: 'Herramientas' },
    design: { fr: 'Design', en: 'Design', es: 'Diseño' },
  };
  return table[cat]?.[locale] ?? cat;
}

function SourceMedia({ item, unavailable }: { item: PublicExample; unavailable: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <div className="flex h-full w-full items-center justify-center gap-2 bg-subtle px-4 text-center text-xs text-faint">
      <ImageOff size={18} />
      {unavailable}
    </div>
  ) : (
    <img
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      src={item.mediaUrl}
      alt={item.title}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover"
    />
  );
}

export function LandingDemo() {
  const { t, language } = useWebI18n();
  const [screen, setScreen] = useState<'library' | 'reader'>('library');
  const [selected, setSelected] = useState(entries[0]!.id);
  const [view, setView] = useState<'all' | 'later' | 'unread' | 'favorites'>('all');
  const [search, setSearch] = useState('');
  const [source, setSource] = useState('all');
  const [category, setCategory] = useState('all');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [sort, setSort] = useState('newest');
  // Demo-only state: never expose the owner's real favorites or reading history.
  const [favorites, setFavorites] = useState<string[]>([entries[3]!.id, entries[6]!.id]);
  const [later, setLater] = useState<string[]>([entries[1]!.id, entries[4]!.id, entries[9]!.id]);
  const [read, setRead] = useState<string[]>([entries[2]!.id, entries[8]!.id]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const locale = (language || 'fr') as WebLanguage;

  const filtered = useMemo(
    () =>
      entries
        .filter((item) => {
          const matchesView =
            view === 'all' ||
            (view === 'later' && later.includes(item.id)) ||
            (view === 'favorites' && favorites.includes(item.id)) ||
            (view === 'unread' && !read.includes(item.id));
          return (
            matchesView &&
            (source === 'all' || source === item.source) &&
            (category === 'all' || category === item.category) &&
            `${item.title} ${item.description[locale]} ${item.author} ${item.handle} ${item.category} ${categoryLabel(item.category, locale)}`
              .toLowerCase()
              .includes(search.trim().toLowerCase())
          );
        })
        .sort((a, b) =>
          sort === 'oldest'
            ? entries.indexOf(b) - entries.indexOf(a)
            : entries.indexOf(a) - entries.indexOf(b),
        ),
    [view, later, favorites, read, source, category, search, sort, locale],
  );
  const active = entries.find((entry) => entry.id === selected) || entries[0]!;
  const labels = {
    fr: {
      preview: 'Vraies publications · interface interactive',
      posts: 'publications',
      verified: 'Fil enregistré',
      source: 'Sources',
      newest: 'Enregistrés récemment',
      oldest: 'Plus anciens',
      clear: 'Réinitialiser',
      selection: 'Exemples publics',
      sourceLink: 'Voir la publication originale',
      noImage: 'Aperçu indisponible',
    },
    en: {
      preview: 'Real posts · interactive interface',
      posts: 'posts',
      verified: 'Saved thread',
      source: 'Sources',
      newest: 'Recently saved',
      oldest: 'Oldest first',
      clear: 'Reset',
      selection: 'Public examples',
      sourceLink: 'View original post',
      noImage: 'Preview unavailable',
    },
    es: {
      preview: 'Publicaciones reales · interfaz interactiva',
      posts: 'publicaciones',
      verified: 'Hilo guardado',
      source: 'Fuentes',
      newest: 'Guardados recientemente',
      oldest: 'Más antiguos',
      clear: 'Restablecer',
      selection: 'Ejemplos públicos',
      sourceLink: 'Ver publicación original',
      noImage: 'Vista previa no disponible',
    },
  }[locale];

  const toggle = (id: string, items: string[], update: (next: string[]) => void) =>
    update(items.includes(id) ? items.filter((x) => x !== id) : [...items, id]);
  const navigate = (next: typeof view) => {
    setView(next);
    setScreen('library');
    setMobileMenu(false);
  };

  return (
    <section id="apercu" aria-label={t('demoAria')} className="relative scroll-mt-20">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[11.5px] font-medium text-fg shadow-xs">
          <span className="size-2 rounded-full bg-success" />
          {t('demoBadge')}
        </span>
        <span className="text-[12px] text-muted">{labels.preview}</span>
      </div>

      <div
        data-testid="landing-demo"
        className="overflow-hidden rounded-2xl border border-line bg-surface text-fg shadow-float"
      >
        <div className="flex h-10 items-center gap-3 border-b border-line bg-subtle/70 px-4">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-line" />
            <span className="size-2.5 rounded-full bg-line" />
            <span className="size-2.5 rounded-full bg-line" />
          </div>
          <span className="mx-auto rounded-md border border-line bg-surface px-5 py-0.5 text-[11px] font-medium text-muted">
            theard-x.vercel.app
          </span>
          <span className="w-9" />
        </div>

        <div className="relative flex h-[560px] min-w-0 sm:h-[620px]">
          {screen === 'reader' ? (
            <LandingReader
              key={active.id}
              example={active}
              language={locale}
              favorite={favorites.includes(active.id)}
              later={later.includes(active.id)}
              onBack={() => setScreen('library')}
              onFavorite={() => toggle(active.id, favorites, setFavorites)}
              onLater={() => toggle(active.id, later, setLater)}
            />
          ) : (
            <>
              <aside
                aria-label={t('demoNavigation')}
                className={`${mobileMenu ? 'absolute inset-y-0 left-0 z-20 flex w-[210px] shadow-xl' : 'hidden'} shrink-0 flex-col border-r border-line bg-bg p-3 md:flex md:w-[196px] lg:w-[210px]`}
              >
                <div className="mb-4 flex items-center gap-2 px-1.5 pt-1 text-[13px] font-semibold text-fg">
                  <LogoMark size={20} />
                  <span>TheardX</span>
                  <button
                    type="button"
                    aria-label={t('closeMenu')}
                    onClick={() => setMobileMenu(false)}
                    className="ml-auto rounded-md p-1 text-muted hover:text-fg md:hidden"
                  >
                    <X size={16} />
                  </button>
                </div>

                {(
                  [
                    ['all', t('all')],
                    ['later', t('later')],
                    ['unread', t('unread')],
                    ['favorites', t('favorites')],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    data-testid={`demo-nav-${id}`}
                    onClick={() => navigate(id)}
                    aria-pressed={view === id}
                    className={`ts-focus mb-0.5 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] transition-colors ${view === id ? 'bg-surface font-semibold text-accent shadow-xs' : 'text-muted hover:bg-surface/70 hover:text-fg'}`}
                  >
                    {id === 'all' ? (
                      <Grid2X2 size={14} />
                    ) : id === 'later' ? (
                      <Clock3 size={14} />
                    ) : id === 'favorites' ? (
                      <Star size={14} />
                    ) : (
                      <Bookmark size={14} />
                    )}
                    <span className="flex-1 truncate">{label}</span>
                    <span className="text-[10.5px] font-normal tabular-nums text-faint">
                      {id === 'all'
                        ? entries.length
                        : id === 'later'
                          ? later.length
                          : id === 'favorites'
                            ? favorites.length
                            : entries.length - read.length}
                    </span>
                  </button>
                ))}

                <div className="mt-5 border-t border-line pt-4 text-[10px] font-semibold uppercase tracking-[.1em] text-faint">
                  {t('collections')}
                </div>
                <div className="mt-2.5 flex items-center gap-2 px-1 text-[12px] text-muted">
                  <Folder size={13} className="text-success" />
                  <span className="truncate">{labels.selection}</span>
                  <span className="ml-auto text-[11px] tabular-nums text-faint">
                    {entries.length}
                  </span>
                </div>

                <div className="mt-5 text-[10px] font-semibold uppercase tracking-[.1em] text-faint">
                  {t('categories')}
                </div>
                <div className="mt-2 flex flex-col gap-1">
                  {categoryKeys.map((cat) => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => {
                        setCategory(category === cat ? 'all' : cat);
                        setMobileMenu(false);
                      }}
                      className={`ts-focus flex items-center gap-2 rounded-lg px-1.5 py-1.5 text-left text-[12px] transition-colors ${category === cat ? 'bg-accent-soft font-semibold text-accent' : 'text-muted hover:bg-surface/70 hover:text-fg'}`}
                    >
                      <span className="size-2 rounded-xs border border-accent/60" />
                      {categoryLabel(cat, locale)}
                    </button>
                  ))}
                </div>

                <div className="mt-auto border-t border-line pt-3 text-[11px] text-faint">
                  {t('localStorage')}
                </div>
              </aside>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex min-h-[54px] items-center justify-between gap-2 border-b border-line px-3 sm:px-5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={t('demoNavigation')}
                      onClick={() => setMobileMenu((v) => !v)}
                      className="ts-focus rounded-lg p-1.5 text-muted hover:bg-subtle md:hidden"
                    >
                      <Menu size={19} />
                    </button>
                    <h2 className="text-[15.5px] font-semibold tracking-tight text-fg sm:text-[17px]">
                      {t('library')}{' '}
                      <span className="ml-1 text-xs font-normal tabular-nums text-faint">
                        {filtered.length}
                      </span>
                    </h2>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg border border-line bg-bg p-0.5">
                    <button
                      type="button"
                      aria-label={t('cards')}
                      aria-pressed={layout === 'grid'}
                      onClick={() => setLayout('grid')}
                      className={`ts-focus rounded-md p-1.5 ${layout === 'grid' ? 'bg-surface text-accent shadow-xs' : 'text-muted hover:text-fg'}`}
                    >
                      <Grid2X2 size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label={t('list')}
                      aria-pressed={layout === 'list'}
                      onClick={() => setLayout('list')}
                      className={`ts-focus rounded-md p-1.5 ${layout === 'list' ? 'bg-surface text-accent shadow-xs' : 'text-muted hover:text-fg'}`}
                    >
                      <List size={15} />
                    </button>
                  </div>
                </div>

                <div
                  role="tabpanel"
                  aria-label={t('library')}
                  data-testid="demo-library-panel"
                  className="flex min-h-0 flex-1 flex-col"
                >
                  <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-3 py-2.5 sm:px-5">
                    <label className="flex min-w-[155px] flex-1 items-center gap-2 rounded-lg border border-line bg-bg px-3 py-1.5 text-muted focus-within:border-accent/50 lg:max-w-[280px]">
                      <Search size={14} />
                      <input
                        data-testid="demo-search"
                        aria-label={t('searchLibrary')}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={t('search')}
                        className="w-full min-w-0 bg-transparent text-[12.5px] text-fg outline-none placeholder:text-faint"
                      />
                    </label>
                    <select
                      aria-label={labels.source}
                      value={source}
                      onChange={(e) => setSource(e.target.value)}
                      className="ts-focus max-w-[130px] rounded-lg border border-line bg-bg px-2.5 py-1.5 text-[12px] text-fg"
                    >
                      <option value="all">{t('allSources')}</option>
                      <option value="X">X</option>
                      <option value="Reddit">Reddit</option>
                    </select>
                    <select
                      aria-label={t('categories')}
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="ts-focus max-w-[155px] rounded-lg border border-line bg-bg px-2.5 py-1.5 text-[12px] text-fg"
                    >
                      <option value="all">{t('allCategories')}</option>
                      {categoryKeys.map((cat) => (
                        <option key={cat} value={cat}>
                          {categoryLabel(cat, locale)}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label={t('sort')}
                      value={sort}
                      onChange={(e) => setSort(e.target.value)}
                      className="ts-focus max-w-[160px] rounded-lg border border-line bg-bg px-2.5 py-1.5 text-[12px] text-fg"
                    >
                      <option value="newest">{labels.newest}</option>
                      <option value="oldest">{labels.oldest}</option>
                    </select>
                    {search || source !== 'all' || category !== 'all' || view !== 'all' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearch('');
                          setSource('all');
                          setCategory('all');
                          setView('all');
                        }}
                        className="ts-focus flex items-center gap-1 text-[12px] font-medium text-accent hover:underline"
                      >
                        <X size={13} />
                        {labels.clear}
                      </button>
                    ) : null}
                  </div>

                  <div
                    className="min-h-0 flex-1 overflow-y-auto bg-bg p-3 sm:p-4"
                    data-testid="demo-card-scroll"
                  >
                    {filtered.length === 0 ? (
                      <div className="flex h-40 flex-col items-center justify-center gap-2 text-muted">
                        <Search size={22} />
                        <p className="text-sm">{t('noResults')}</p>
                      </div>
                    ) : (
                      <div
                        className={
                          layout === 'grid'
                            ? 'grid grid-cols-1 gap-3 min-[470px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                            : 'grid grid-cols-1 gap-2.5 lg:grid-cols-2'
                        }
                      >
                        {filtered.map((item) => {
                          const isUnread = !read.includes(item.id);
                          return (
                            <article
                              key={item.id}
                              className={`flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xs transition hover:border-accent/45 ${layout === 'list' ? 'sm:flex-row' : ''}`}
                            >
                              <button
                                type="button"
                                data-testid={`demo-entry-${entries.indexOf(item)}`}
                                onClick={() => {
                                  setSelected(item.id);
                                  setScreen('reader');
                                  setRead((r) => (r.includes(item.id) ? r : [...r, item.id]));
                                }}
                                className="ts-focus group min-w-0 flex-1 p-3 text-left"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent">
                                    {item.author
                                      .split(' ')
                                      .map((p) => p[0])
                                      .join('')
                                      .slice(0, 2)}
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block truncate text-[11.5px] font-semibold text-fg">
                                      {item.author}
                                    </span>
                                    <span className="block truncate text-[10px] text-faint">
                                      {item.handle} · {item.source}
                                    </span>
                                  </span>
                                </div>
                                <h3 className="mt-2.5 line-clamp-2 min-h-[34px] text-[12.5px] font-semibold leading-[1.4] text-fg group-hover:text-accent">
                                  {isUnread ? (
                                    <span
                                      aria-hidden="true"
                                      className="mr-1.5 inline-block size-1.5 rounded-full bg-accent align-middle"
                                    />
                                  ) : null}
                                  {item.title}
                                </h3>
                                <p className="mt-1.5 line-clamp-2 min-h-[32px] text-[11px] leading-[1.55] text-muted">
                                  {item.description[locale]}
                                </p>
                                <div className="mt-2.5 h-[108px] overflow-hidden rounded-lg border border-line/60">
                                  <SourceMedia item={item} unavailable={labels.noImage} />
                                </div>
                              </button>
                              <div className="border-t border-line/70 px-3 py-2">
                                <div className="flex flex-wrap items-center gap-1 text-[10px]">
                                  <span className="rounded bg-subtle px-1.5 py-0.5 font-medium text-muted">
                                    {item.publicationCount} {labels.posts}
                                  </span>
                                  <span className="inline-flex items-center gap-0.5 rounded bg-success/10 px-1.5 py-0.5 font-medium text-success">
                                    <CheckCircle2 size={10} />
                                    {labels.verified}
                                  </span>
                                  <span className="rounded bg-accent-soft px-1.5 py-0.5 font-medium text-accent">
                                    {categoryLabel(item.category, locale)}
                                  </span>
                                </div>
                                <div className="mt-2 flex items-center gap-2 text-[10px] text-faint">
                                  <span>{item.source}</span>
                                  <a
                                    href={item.sourceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${labels.sourceLink} : ${item.author}`}
                                    className="ts-focus rounded p-0.5 text-accent hover:bg-accent-soft"
                                  >
                                    <ExternalLink size={12} />
                                  </a>
                                  <span className="ml-auto">{read.includes(item.id) ? '✓' : '○'}</span>
                                  <button
                                    type="button"
                                    aria-label={`${favorites.includes(item.id) ? t('removeFavorites') : t('addFavorites')} : ${item.author}`}
                                    aria-pressed={favorites.includes(item.id)}
                                    onClick={() => toggle(item.id, favorites, setFavorites)}
                                    className="ts-focus rounded p-0.5 text-accent hover:bg-accent-soft"
                                  >
                                    <Star
                                      size={14}
                                      fill={favorites.includes(item.id) ? 'currentColor' : 'none'}
                                    />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`${later.includes(item.id) ? t('removeLater') : t('addLater')} : ${item.author}`}
                                    aria-pressed={later.includes(item.id)}
                                    onClick={() => toggle(item.id, later, setLater)}
                                    className="ts-focus rounded p-0.5 text-accent hover:bg-accent-soft"
                                  >
                                    <Bookmark
                                      size={14}
                                      fill={later.includes(item.id) ? 'currentColor' : 'none'}
                                    />
                                  </button>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      <p className="mt-3 text-center text-[12px] text-faint">{t('demoDisclaimer')}</p>
    </section>
  );
}
