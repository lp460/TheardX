import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Heart,
  ImageOff,
  Layers3,
  Library,
  MessageCircle,
  MessageSquareQuote,
  MoreHorizontal,
  MousePointerClick,
  Repeat2,
  Save,
  Share2,
  SlidersHorizontal,
  Sparkles,
  ThumbsUp,
  X,
  ZoomIn,
} from 'lucide-react';
import { LogoMark } from '@/components/Logo';
import { ExtractedThread, capturedThreadPlainText } from './ExtractedThread';
import { useWebI18n, type WebLanguage } from './i18n';
import { realRedditExample, realXExample, type PublicExample } from './realExamples';

type Platform = 'x' | 'reddit';
type ShowcaseAction =
  | 'save-thread'
  | 'save-post'
  | 'save-references'
  | 'select'
  | 'copy-thread'
  | 'copy-post'
  | 'copy-text'
  | 'read'
  | 'options'
  | 'library';

const copy = {
  fr: {
    eyebrow: 'L’extension, dans son élément',
    title: 'Il s’ajoute directement à X et Reddit.',
    subtitle:
      'Comparez de vraies publications publiques sur X et Reddit avec ou sans les commandes TheardX.',
    tabs: 'Choisir une plateforme',
    without: 'Avant',
    with: 'Avec TheardX',
    switchLabel: 'Afficher les ajouts de l’extension',
    join: 'Rejoindre',
    save: 'Enregistrer',
    update: 'Mettre à jour',
    copy: 'Copier',
    read: 'Lire',
    more: 'Toutes les actions TheardX',
    complete: 'messages · complet',
    openSource: 'Voir la publication originale',
    menuTitle: 'TheardX',
    menuSaveThread: 'Enregistrer le thread',
    menuSaveDiscussion: 'Enregistrer la discussion',
    menuSavePost: 'Enregistrer cette publication',
    menuReferences: 'Enregistrer avec citations et liens',
    menuSelection: 'Ajouter à une sélection…',
    menuCopyThread: 'Copier le thread (Markdown)',
    menuCopyDiscussion: 'Copier la discussion (Markdown)',
    menuCopyPost: 'Copier cette publication',
    menuCopyText: 'Copier le thread (texte brut)',
    menuRead: 'Lire dans TheardX',
    menuOptions: 'Collection, tags, note…',
    menuLibrary: 'Ouvrir la bibliothèque',
    example:
      'Vraies publications publiques · commandes simulées, sans modification de votre bibliothèque',
    saved: 'Publication enregistrée dans la simulation',
    copied: 'Texte original extrait copié',
    copyFailed: 'Copie impossible ici',
    selection: 'Sélection disponible dans l’extension réelle',
    options: 'Collections et notes disponibles dans l’extension réelle',
    library: 'Votre vraie bibliothèque s’ouvre après connexion',
    reader: 'Lecture dans TheardX',
    back: 'Retour à la publication',
    readerNote: 'Voici les textes originaux extraits et enregistrés depuis cette publication.',
    addedTitle: 'Ce que TheardX ajoute',
    addedOneTitle: 'Une barre directement sous le post',
    addedOne: 'Enregistrer, copier ou ouvrir le lecteur en un clic, sans quitter X ou Reddit.',
    addedTwoTitle: 'Un menu de capture complet',
    addedTwo:
      'Sauvegarde du fil, des citations et des liens ; copie Markdown ou texte brut ; collections et tags.',
    addedThreeTitle: 'Un suivi des fils',
    addedThree:
      'Sur Reddit, la barre indique le nombre de messages capturés et l’état « complet » ou « incomplet ».',
    seeGuide: 'Installer l’extension',
    realEyebrow: 'Captures réelles',
    realTitle: 'L’extension, telle qu’elle apparaît dans le navigateur.',
    realIntro:
      'Captures originales sur X et Reddit : le bouton, la barre d’actions et le menu de l’extension réelle. Cliquez sur une image pour l’agrandir.',
    realPost: 'Directement sur la publication',
    realActions: 'La barre et le menu de TheardX',
    realZoom: 'Agrandir la capture',
    realClose: 'Fermer la capture',
    realNote:
      'Captures fournies pour illustrer l’extension. Les publications affichées appartiennent à leurs auteurs.',
  },
  en: {
    eyebrow: 'The extension in action',
    title: 'It works right inside X and Reddit.',
    subtitle: 'Compare real public posts on X and Reddit with and without TheardX controls.',
    tabs: 'Choose a platform',
    without: 'Before',
    with: 'With TheardX',
    switchLabel: 'Show extension additions',
    join: 'Join',
    save: 'Save',
    update: 'Update',
    copy: 'Copy',
    read: 'Read',
    more: 'All TheardX actions',
    complete: 'messages · complete',
    openSource: 'View original post',
    menuTitle: 'TheardX',
    menuSaveThread: 'Save thread',
    menuSaveDiscussion: 'Save discussion',
    menuSavePost: 'Save this post',
    menuReferences: 'Save with quotes and links',
    menuSelection: 'Add to a selection…',
    menuCopyThread: 'Copy thread (Markdown)',
    menuCopyDiscussion: 'Copy discussion (Markdown)',
    menuCopyPost: 'Copy this post',
    menuCopyText: 'Copy thread (plain text)',
    menuRead: 'Read in TheardX',
    menuOptions: 'Collection, tags, note…',
    menuLibrary: 'Open library',
    example: 'Real public posts · simulated controls, no changes to your library',
    saved: 'Post saved in this simulation',
    copied: 'Original extracted text copied',
    copyFailed: 'Clipboard unavailable here',
    selection: 'Selections are available in the real extension',
    options: 'Collections and notes are available in the real extension',
    library: 'Your real library opens after sign-in',
    reader: 'Read in TheardX',
    back: 'Back to post',
    readerNote: 'These are the original extracted texts saved from this post.',
    addedTitle: 'What TheardX adds',
    addedOneTitle: 'A toolbar below each post',
    addedOne: 'Save, copy or open the reader in one click without leaving X or Reddit.',
    addedTwoTitle: 'A full capture menu',
    addedTwo:
      'Save threads, quotes and links; copy Markdown or plain text; organize with collections and tags.',
    addedThreeTitle: 'Thread status at a glance',
    addedThree:
      'On Reddit, the toolbar shows the captured message count and whether the discussion is complete or incomplete.',
    seeGuide: 'Install the extension',
    realEyebrow: 'Real screenshots',
    realTitle: 'The extension, as it looks in your browser.',
    realIntro:
      'Original screenshots from X and Reddit showing the real extension button, toolbar and menu. Tap an image to zoom in.',
    realPost: 'Right on the post',
    realActions: 'The TheardX toolbar and menu',
    realZoom: 'Enlarge screenshot',
    realClose: 'Close screenshot',
    realNote:
      'Screenshots shared to illustrate the extension. Posts shown belong to their respective authors.',
  },
  es: {
    eyebrow: 'La extensión en acción',
    title: 'Se integra directamente en X y Reddit.',
    subtitle: 'Compara publicaciones públicas reales en X y Reddit con y sin los controles de TheardX.',
    tabs: 'Elegir plataforma',
    without: 'Antes',
    with: 'Con TheardX',
    switchLabel: 'Mostrar lo que añade la extensión',
    join: 'Unirse',
    save: 'Guardar',
    update: 'Actualizar',
    copy: 'Copiar',
    read: 'Leer',
    more: 'Todas las acciones de TheardX',
    complete: 'mensajes · completo',
    openSource: 'Ver publicación original',
    menuTitle: 'TheardX',
    menuSaveThread: 'Guardar hilo',
    menuSaveDiscussion: 'Guardar conversación',
    menuSavePost: 'Guardar esta publicación',
    menuReferences: 'Guardar con citas y enlaces',
    menuSelection: 'Añadir a una selección…',
    menuCopyThread: 'Copiar hilo (Markdown)',
    menuCopyDiscussion: 'Copiar conversación (Markdown)',
    menuCopyPost: 'Copiar publicación',
    menuCopyText: 'Copiar hilo (texto plano)',
    menuRead: 'Leer en TheardX',
    menuOptions: 'Colección, etiquetas, nota…',
    menuLibrary: 'Abrir biblioteca',
    example: 'Publicaciones públicas reales · controles simulados, tu biblioteca no se modifica',
    saved: 'Publicación guardada en la simulación',
    copied: 'Texto original extraído copiado',
    copyFailed: 'No se puede copiar aquí',
    selection: 'Las selecciones están en la extensión real',
    options: 'Las colecciones y notas están en la extensión real',
    library: 'Tu biblioteca se abre al iniciar sesión',
    reader: 'Leer en TheardX',
    back: 'Volver a la publicación',
    readerNote: 'Estos son los textos originales extraídos y guardados de esta publicación.',
    addedTitle: 'Lo que añade TheardX',
    addedOneTitle: 'Una barra debajo de cada publicación',
    addedOne: 'Guarda, copia o abre el lector en un clic sin salir de X o Reddit.',
    addedTwoTitle: 'Un menú completo',
    addedTwo:
      'Guarda hilos, citas y enlaces; copia Markdown o texto plano; organiza colecciones y etiquetas.',
    addedThreeTitle: 'Estado de las conversaciones',
    addedThree:
      'En Reddit se muestra el número de mensajes capturados y si la conversación está completa o incompleta.',
    seeGuide: 'Instalar la extensión',
    realEyebrow: 'Capturas reales',
    realTitle: 'Así se ve la extensión en el navegador.',
    realIntro:
      'Capturas originales de X y Reddit con el botón, la barra y el menú reales de la extensión. Pulsa una imagen para ampliarla.',
    realPost: 'Directamente en la publicación',
    realActions: 'La barra y el menú de TheardX',
    realZoom: 'Ampliar captura',
    realClose: 'Cerrar captura',
    realNote:
      'Capturas compartidas para mostrar la extensión. Las publicaciones pertenecen a sus respectivos autores.',
  },
};

const realScreenshots: Record<Platform, [string, string]> = {
  x: ['/showcase/threadshelf-x-post.png', '/showcase/threadshelf-x-menu.png'],
  reddit: ['/showcase/threadshelf-reddit-post.png', '/showcase/threadshelf-reddit-toolbar.png'],
};

function RealScreenshots({ platform, labels }: { platform: Platform; labels: typeof copy.fr }) {
  const [zoomed, setZoomed] = useState<number | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLButtonElement>(null);
  const shots = realScreenshots[platform];

  useEffect(() => {
    if (zoomed === null) return;
    const previousOverflow = document.body.style.overflow;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setZoomed(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onEscape);
    closeButton.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onEscape);
      lastTrigger.current?.focus();
    };
  }, [zoomed]);

  return (
    <div
      data-testid="extension-real-gallery"
      className="mt-6 overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-6"
    >
      <div className="mb-4 max-w-2xl">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[.14em] text-accent">
          <ZoomIn size={14} />
          {labels.realEyebrow} · {platform === 'x' ? 'X' : 'Reddit'}
        </span>
        <h3 className="mt-1.5 font-serif text-[21px] font-semibold leading-tight tracking-tight text-fg sm:text-[25px]">
          {labels.realTitle}
        </h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{labels.realIntro}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {shots.map((src, index) => (
          <button
            key={src}
            data-testid={`extension-real-screenshot-${index}`}
            type="button"
            aria-label={`${labels.realZoom} : ${platform === 'x' ? 'X' : 'Reddit'} · ${index === 0 ? labels.realPost : labels.realActions}`}
            onClick={(event) => {
              lastTrigger.current = event.currentTarget;
              setZoomed(index);
            }}
            className="ts-focus group overflow-hidden rounded-xl border border-line bg-bg text-left transition hover:border-accent/45 hover:shadow-sm"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-subtle">
              <img
                src={src}
                alt={`${platform === 'x' ? 'X' : 'Reddit'} : ${index === 0 ? labels.realPost : labels.realActions}`}
                width={platform === 'x' ? (index === 0 ? 611 : 606) : index === 0 ? 728 : 817}
                height={platform === 'x' ? (index === 0 ? 1015 : 940) : index === 0 ? 549 : 777}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-bottom transition duration-300 group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full bg-fg/85 px-2.5 py-1.5 text-[11px] font-medium text-bg shadow-sm">
                <ZoomIn size={13} />
                {labels.realZoom}
              </span>
            </div>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-accent-soft text-[11px] font-semibold text-accent">
                {index === 0 ? '01' : '02'}
              </span>
              <span className="text-[13px] font-medium text-fg">
                {index === 0 ? labels.realPost : labels.realActions}
              </span>
            </div>
          </button>
        ))}
      </div>

      <p className="mt-3 text-[11px] leading-5 text-faint">{labels.realNote}</p>

      {zoomed !== null ? (
        <div
          data-testid="extension-real-lightbox"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs sm:p-7"
          onClick={() => setZoomed(null)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${platform === 'x' ? 'X' : 'Reddit'} · ${zoomed === 0 ? labels.realPost : labels.realActions}`}
            onClick={(event) => event.stopPropagation()}
            className="relative flex max-h-full max-w-[min(100%,1100px)] flex-col items-center gap-3"
          >
            <button
              ref={closeButton}
              type="button"
              aria-label={labels.realClose}
              onClick={() => setZoomed(null)}
              className="ts-focus self-end rounded-full bg-surface p-2.5 text-fg shadow-lg hover:bg-subtle"
            >
              <X size={20} />
            </button>
            <img
              src={shots[zoomed]}
              alt={`${platform === 'x' ? 'X' : 'Reddit'} · ${zoomed === 0 ? labels.realPost : labels.realActions}`}
              className="max-h-[calc(100dvh-100px)] max-w-full rounded-xl border border-line bg-surface object-contain shadow-2xl"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Graphic({ example, openSource }: { example: PublicExample; openSource: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <a
      href={example.sourceUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${openSource} : ${example.author}`}
      className="ts-focus group relative block h-[185px] overflow-hidden rounded-xl border border-line/70 bg-subtle sm:h-[210px]"
    >
      {failed ? (
        <span className="flex h-full items-center justify-center gap-2 text-xs text-muted">
          <ImageOff size={18} /> {openSource}
        </span>
      ) : (
        <img
          src={example.mediaUrl}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          alt={example.title}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
        />
      )}
      <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-lg bg-fg/85 px-2.5 py-1.5 text-[11px] font-medium text-bg">
        <ExternalLink size={12} />
        {example.source}
      </span>
    </a>
  );
}

export function ExtensionShowcase() {
  const { language } = useWebI18n();
  const labels = copy[language as WebLanguage] ?? copy.fr;
  const [platform, setPlatform] = useState<Platform>('x');
  const [enabled, setEnabled] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [readerOpen, setReaderOpen] = useState(false);
  const [saved, setSaved] = useState<Record<Platform, boolean>>({ x: false, reddit: false });
  const [notice, setNotice] = useState('');
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const menuPanel = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 8, left: 8 });
  const isReddit = platform === 'reddit';
  const example = isReddit ? realRedditExample : realXExample;
  const heading = example.title;

  useLayoutEffect(() => {
    if (!menuOpen || !menuTrigger.current || !menuPanel.current) return;
    const anchor = menuTrigger.current.getBoundingClientRect();
    const panel = menuPanel.current.getBoundingClientRect();
    setMenuPosition({
      top: Math.max(8, Math.min(anchor.top - panel.height - 8, window.innerHeight - panel.height - 8)),
      left: Math.max(8, Math.min(anchor.right - panel.width, window.innerWidth - panel.width - 8)),
    });
  }, [menuOpen, platform]);

  function setSamplePlatform(next: Platform) {
    setPlatform(next);
    setReaderOpen(false);
    setMenuOpen(false);
    setNotice('');
  }

  async function act(action: ShowcaseAction) {
    setMenuOpen(false);
    if (action === 'save-thread' || action === 'save-post' || action === 'save-references') {
      setSaved((previous) => ({ ...previous, [platform]: true }));
      setNotice(labels.saved);
    } else if (action === 'copy-thread' || action === 'copy-post' || action === 'copy-text') {
      try {
        await navigator.clipboard.writeText(
          capturedThreadPlainText(example.id, action === 'copy-post', action === 'copy-thread'),
        );
        setNotice(labels.copied);
      } catch {
        setNotice(labels.copyFailed);
      }
    } else if (action === 'read') {
      setReaderOpen(true);
      setNotice('');
    } else if (action === 'select') setNotice(labels.selection);
    else if (action === 'options') setNotice(labels.options);
    else if (action === 'library') setNotice(labels.library);
  }

  const menuGroups: { action: ShowcaseAction; label: string; icon: typeof Save }[][] = [
    [
      {
        action: 'save-thread',
        label: isReddit ? labels.menuSaveDiscussion : labels.menuSaveThread,
        icon: Layers3,
      },
      { action: 'save-post', label: labels.menuSavePost, icon: Save },
      ...(!isReddit
        ? [{ action: 'save-references' as const, label: labels.menuReferences, icon: MessageSquareQuote }]
        : []),
      { action: 'select', label: labels.menuSelection, icon: MousePointerClick },
    ],
    [
      {
        action: 'copy-thread',
        label: isReddit ? labels.menuCopyDiscussion : labels.menuCopyThread,
        icon: Copy,
      },
      { action: 'copy-post', label: labels.menuCopyPost, icon: Copy },
      { action: 'copy-text', label: labels.menuCopyText, icon: FileText },
    ],
    [
      { action: 'read', label: labels.menuRead, icon: BookOpen },
      { action: 'options', label: labels.menuOptions, icon: SlidersHorizontal },
      { action: 'library', label: labels.menuLibrary, icon: Library },
    ],
  ];

  return (
    <section
      id="sur-x-et-reddit"
      className="scroll-mt-20 border-b border-line/70 bg-subtle/50 px-4 py-14 text-fg sm:px-8 sm:py-18"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[.16em] text-accent">
              <Sparkles size={14} />
              {labels.eyebrow}
            </span>
            <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight tracking-[-0.025em] sm:text-[38px]">
              {labels.title}
            </h2>
            <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted">{labels.subtitle}</p>
          </div>

          <div
            role="tablist"
            aria-label={labels.tabs}
            className="flex shrink-0 self-start rounded-xl border border-line bg-surface p-1 shadow-xs lg:self-auto"
          >
            {(['x', 'reddit'] as const).map((name) => (
              <button
                key={name}
                type="button"
                role="tab"
                data-testid={`extension-platform-${name}`}
                aria-selected={platform === name}
                onClick={() => setSamplePlatform(name)}
                className={`ts-focus min-h-10 rounded-lg px-4 text-[13.5px] font-semibold transition ${platform === name ? 'bg-accent text-accent-fg shadow-xs' : 'text-muted hover:bg-subtle hover:text-fg'}`}
              >
                {name === 'x' ? 'X' : 'Reddit'}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-7 grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,.65fr)]">
          <div className="min-w-0 rounded-2xl border border-line bg-bg p-3 shadow-sm sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="text-[12px] font-semibold text-muted">
                {isReddit ? 'Reddit' : 'X / Twitter'}
              </span>
              <div
                aria-label={labels.switchLabel}
                className="flex items-center rounded-xl border border-line bg-surface p-0.5 text-[11.5px] font-medium"
              >
                <button
                  type="button"
                  data-testid="extension-before"
                  aria-pressed={!enabled}
                  onClick={() => {
                    setEnabled(false);
                    setMenuOpen(false);
                    setNotice('');
                    setReaderOpen(false);
                  }}
                  className={`ts-focus rounded-lg px-3 py-1.5 ${!enabled ? 'bg-fg text-bg' : 'text-muted hover:text-fg'}`}
                >
                  {labels.without}
                </button>
                <button
                  type="button"
                  data-testid="extension-after"
                  aria-pressed={enabled}
                  onClick={() => setEnabled(true)}
                  className={`ts-focus rounded-lg px-3 py-1.5 ${enabled ? 'bg-accent text-accent-fg' : 'text-muted hover:text-fg'}`}
                >
                  {labels.with}
                </button>
              </div>
            </div>

            <div
              className="relative mx-auto w-full max-w-[660px] rounded-xl border border-line bg-surface p-3.5 shadow-xs sm:p-4"
              data-testid="extension-post-preview"
            >
              {readerOpen ? (
                <div
                  data-testid="extension-reader"
                  className="max-h-[560px] min-h-[420px] overflow-y-auto overscroll-contain pr-1"
                >
                  <button
                    type="button"
                    className="ts-focus flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                    onClick={() => setReaderOpen(false)}
                  >
                    <ArrowLeft size={15} />
                    {labels.back}
                  </button>
                  <div className="mx-auto mt-6 max-w-[490px]">
                    <span className="text-[11px] font-semibold uppercase tracking-[.14em] text-accent">
                      {labels.reader}
                    </span>
                    <h3 className="mt-2 font-serif text-[25px] font-semibold leading-tight text-fg sm:text-[31px]">
                      {heading}
                    </h3>
                    <div className="my-4 h-px bg-line" />
                    <p className="font-serif text-[16px] leading-7 text-muted">
                      {example.description[language]}
                    </p>
                    <div className="my-5">
                      <Graphic key={example.id} example={example} openSource={labels.openSource} />
                    </div>
                    <a
                      href={example.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ts-focus inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                    >
                      <ExternalLink size={14} />
                      {labels.openSource}
                    </a>
                    <p className="mt-4 rounded-xl bg-accent-soft/70 p-3.5 text-xs leading-6 text-fg">
                      {labels.readerNote}
                    </p>
                    <ExtractedThread example={example} language={language as WebLanguage} />
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${isReddit ? 'bg-warning/15 text-warning' : 'bg-accent-soft text-accent'}`}
                    >
                      {isReddit ? 'r/' : example.author.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-fg">
                        {isReddit ? example.handle : example.author}{' '}
                        <span className="font-normal text-faint">· {example.source}</span>
                      </span>
                      <span className="block truncate text-[11px] text-muted">
                        {isReddit ? example.author : example.handle}
                      </span>
                    </div>
                    {isReddit ? (
                      <span className="rounded-full bg-fg px-3 py-1 text-[11px] font-semibold text-bg">
                        {labels.join}
                      </span>
                    ) : (
                      <MoreHorizontal size={18} className="text-faint" />
                    )}
                  </div>

                  <h3 className="mt-2.5 text-[15.5px] font-semibold leading-snug text-fg sm:text-[17px]">
                    {example.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                    {example.description[language]}
                  </p>
                  <div className="mt-3">
                    <Graphic key={example.id} example={example} openSource={labels.openSource} />
                  </div>
                  <a
                    href={example.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ts-focus mt-2 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-accent hover:underline"
                  >
                    <ExternalLink size={12} />
                    {labels.openSource} · {example.source}
                  </a>

                  <div className="mt-2.5 flex items-center gap-5 border-t border-line pt-2 text-[11px] text-faint">
                    <MessageCircle size={15} />
                    {isReddit ? <ThumbsUp size={15} /> : <Repeat2 size={15} />}
                    <Heart size={15} />
                    <span className="ml-auto flex items-center gap-2">
                      <Bookmark size={15} />
                      <Share2 size={15} />
                      {enabled ? (
                        <button
                          type="button"
                          aria-label={labels.more}
                          onClick={() => setMenuOpen((value) => !value)}
                          className="ts-focus flex size-7 items-center justify-center rounded-lg bg-accent-soft text-accent"
                          data-testid="extension-post-icon"
                        >
                          <LogoMark size={16} />
                        </button>
                      ) : null}
                    </span>
                  </div>

                  {enabled ? (
                    <div className="relative mt-3" data-testid="extension-added-toolbar">
                      <div className="inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-2xl border border-line bg-bg p-1 text-[11.5px] shadow-xs sm:rounded-full sm:text-[12px]">
                        <span className="inline-flex items-center gap-1.5 px-2 font-semibold text-accent">
                          <LogoMark size={16} /> TheardX
                        </span>
                        <span className="mx-0.5 h-4 w-px bg-line" />
                        <button
                          type="button"
                          onClick={() => void act('save-thread')}
                          className="ts-focus rounded-full px-2.5 py-1 font-semibold text-accent hover:bg-accent-soft"
                        >
                          {saved[platform] ? labels.update : labels.save}
                        </button>
                        <span className="h-4 w-px bg-line" />
                        <button
                          type="button"
                          onClick={() => void act('copy-thread')}
                          className="ts-focus rounded-full px-2.5 py-1 font-medium text-fg hover:bg-subtle"
                        >
                          {labels.copy}
                        </button>
                        <span className="h-4 w-px bg-line" />
                        <button
                          type="button"
                          onClick={() => void act('read')}
                          className="ts-focus rounded-full px-2.5 py-1 font-medium text-fg hover:bg-subtle"
                        >
                          {labels.read}
                        </button>
                        <span className="h-4 w-px bg-line" />
                        <button
                          type="button"
                          data-testid="extension-more"
                          ref={menuTrigger}
                          aria-label={labels.more}
                          aria-expanded={menuOpen}
                          onClick={() => setMenuOpen((value) => !value)}
                          className="ts-focus rounded-full px-2 py-1 font-bold text-muted hover:bg-subtle hover:text-fg"
                        >
                          •••
                        </button>
                        {isReddit ? (
                          <span className="whitespace-nowrap px-1.5 text-[10.5px] text-muted">
                            <span className="mr-1 inline-block size-1.5 rounded-full bg-warning" />
                            {example.publicationCount} {labels.complete}
                          </span>
                        ) : null}
                      </div>

                      {menuOpen ? (
                        <div
                          ref={menuPanel}
                          role="menu"
                          aria-label={labels.more}
                          data-testid="extension-action-menu"
                          className="fixed z-30 w-[min(285px,calc(100vw-16px))] overflow-hidden rounded-xl border border-line bg-surface text-fg shadow-float"
                          style={menuPosition}
                        >
                          <div className="border-b border-line px-3.5 py-2.5">
                            <div className="flex items-center gap-2 text-xs font-semibold">
                              <LogoMark size={16} />
                              {labels.menuTitle}
                            </div>
                            <p className="mt-0.5 line-clamp-1 text-[10.5px] text-muted">
                              {example.title}
                            </p>
                          </div>
                          {menuGroups.map((group, i) => (
                            <div key={i} className="border-b border-line/70 py-1 last:border-0">
                              {group.map(({ action, label, icon: Icon }) => (
                                <button
                                  role="menuitem"
                                  type="button"
                                  key={action}
                                  onClick={() => void act(action)}
                                  className="ts-focus flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[12px] transition hover:bg-subtle"
                                >
                                  <Icon size={14} className="shrink-0 text-muted" />
                                  {label}
                                </button>
                              ))}
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {notice && enabled ? (
                    <p
                      role="status"
                      className="mt-3 inline-flex items-center gap-2 rounded-lg bg-success/10 px-3 py-1.5 text-[11.5px] font-medium text-success"
                    >
                      <Check size={14} />
                      {notice}
                    </p>
                  ) : null}
                </>
              )}
            </div>
            <p className="mt-3 text-center text-[11px] text-faint">{labels.example}</p>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-accent">
              <LogoMark size={19} />
              {labels.addedTitle}
            </div>
            {(
              [
                [Layers3, labels.addedOneTitle, labels.addedOne],
                [MessageSquareQuote, labels.addedTwoTitle, labels.addedTwo],
                [Bookmark, labels.addedThreeTitle, labels.addedThree],
              ] as const
            ).map(([Icon, title, description], index) => (
              <div key={title} className="flex gap-3.5 border-t border-line/70 pt-4">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Icon size={18} />
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[.1em] text-faint">
                    0{index + 1}
                  </span>
                  <h3 className="mt-0.5 text-[13.5px] font-semibold text-fg">{title}</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{description}</p>
                </div>
              </div>
            ))}
            <a
              href="#installation"
              className="ts-focus mt-2 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-[13.5px] font-semibold text-accent-fg transition hover:opacity-95"
            >
              {labels.seeGuide} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <RealScreenshots platform={platform} labels={labels} />
      </div>
    </section>
  );
}
