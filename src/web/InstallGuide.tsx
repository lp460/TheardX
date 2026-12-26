import { useState } from 'react';
import { Check, Clipboard, Download, ExternalLink, FolderOpen, Info, Puzzle } from 'lucide-react';
import { useWebI18n, type WebLanguage } from './i18n';

const browsers = [
  {
    id: 'chrome',
    name: 'Chrome',
    address: 'chrome://extensions',
    docs: 'https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world',
  },
  {
    id: 'brave',
    name: 'Brave',
    address: 'brave://extensions',
    docs: 'https://support.brave.app/hc/en-us/articles/360017909112-How-can-I-add-extensions-to-Brave',
  },
  {
    id: 'edge',
    name: 'Edge',
    address: 'edge://extensions',
    docs: 'https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading',
  },
  {
    id: 'arc',
    name: 'Arc',
    address: 'arc://extensions',
    docs: 'https://start.arc.net/command-bar-actions',
  },
] as const;
type BrowserId = (typeof browsers)[number]['id'];

const content = {
  fr: {
    eyebrow: 'Installation guidée',
    title: 'Installez TheardX, sans quitter cette page.',
    description:
      'Choisissez votre navigateur : suivez ces 4 étapes documentées par son éditeur.',
    select: 'Choisir un navigateur',
    downloaded: 'Télécharger l’extension (.zip)',
    stepOneTitle: 'Téléchargez et décompressez',
    stepOne:
      'Téléchargez le ZIP ci-dessous, puis extrayez-le dans un dossier permanent sur votre ordinateur (il contient manifest.json).',
    stepTwoTitle: 'Ouvrez le gestionnaire d’extensions',
    stepTwo:
      'Copiez cette adresse et collez-la dans la barre d’adresse de votre navigateur.',
    arcTip:
      'Dans Arc, ouvrez la barre de commande (⌘T sur Mac) puis recherchez « Manage Extensions ».',
    braveTip: 'Dans Brave, vous pouvez aussi passer par Menu → Plus d’outils → Extensions.',
    stepThreeTitle: 'Activez le mode développeur',
    stepThree:
      'Dans le gestionnaire d’extensions, activez « Mode développeur » (Developer mode).',
    stepFourTitle: 'Chargez le dossier extrait',
    stepFour:
      'Cliquez sur « Charger l’extension non empaquetée » (Load unpacked) et sélectionnez le dossier contenant manifest.json.',
    arcFootnote:
      'Arc utilise les extensions Chrome. Les intitulés peuvent varier selon sa version.',
    openDocs: 'Documentation officielle',
    copied: 'Adresse copiée',
    copy: 'Copier l’adresse',
    note: 'Mise à jour manuelle : conservez le dossier extrait et remplacez les fichiers dans CE MÊME dossier, puis rechargez l’extension et vos onglets X/Reddit. Le ZIP ne se met pas à jour automatiquement.',
    ios: 'Sur iPhone et Safari, utilisez la PWA via « Sur l’écran d’accueil » : aucune extension desktop requise.',
    firstSaveTitle: 'Votre premier article',
    firstSave:
      'Épinglez TheardX dans la barre des extensions, ouvrez un post X ou Reddit, puis cliquez sur TheardX pour l’enregistrer dans votre bibliothèque.',
    reportIssue: 'Un problème ? Signalez-le',
  },
  en: {
    eyebrow: 'Step-by-step installation',
    title: 'Install TheardX without leaving this page.',
    description: 'Choose your browser and follow the 4 steps documented by its publisher.',
    select: 'Choose a browser',
    downloaded: 'Download extension (.zip)',
    stepOneTitle: 'Download and extract',
    stepOne:
      'Download the ZIP below and extract it into a permanent folder on your computer (it contains manifest.json).',
    stepTwoTitle: 'Open the extension manager',
    stepTwo: 'Copy this address and paste it directly into your browser address bar.',
    arcTip: 'In Arc, press ⌘T on Mac and search for “Manage Extensions”.',
    braveTip: 'In Brave, you can also open Menu → More Tools → Extensions.',
    stepThreeTitle: 'Enable developer mode',
    stepThree: 'In the extension manager, turn on “Developer mode”.',
    stepFourTitle: 'Load the extracted folder',
    stepFour:
      'Click “Load unpacked” and select the extracted folder containing manifest.json.',
    arcFootnote: 'Arc uses Chrome extensions. Labels may vary by version.',
    openDocs: 'Official documentation',
    copied: 'Address copied',
    copy: 'Copy address',
    note: 'Manual desktop updates: keep the extracted folder, replace the files in THAT SAME folder, reload the extension and refresh X/Reddit tabs. ZIP installs do not update automatically.',
    ios: 'On iPhone and Safari, use the web PWA via “Add to Home Screen”: no desktop extension needed.',
    firstSaveTitle: 'Save your first article',
    firstSave:
      'Pin TheardX in your extensions bar, open a post on X or Reddit, and click TheardX to save it to your library.',
    reportIssue: 'Need help? Report an issue',
  },
  es: {
    eyebrow: 'Instalación paso a paso',
    title: 'Instala TheardX sin salir de esta página.',
    description: 'Elige tu navegador y sigue estos 4 pasos documentados por su fabricante.',
    select: 'Elegir navegador',
    downloaded: 'Descargar extensión (.zip)',
    stepOneTitle: 'Descarga y descomprime',
    stepOne:
      'Descarga el ZIP y extráelo en una carpeta permanente de tu ordenador (contiene manifest.json).',
    stepTwoTitle: 'Abre el gestor de extensiones',
    stepTwo: 'Copia esta dirección y pégala directamente en la barra de direcciones.',
    arcTip: 'En Arc, pulsa ⌘T en Mac y busca « Manage Extensions ».',
    braveTip: 'En Brave, también puedes ir a Menú → Más herramientas → Extensiones.',
    stepThreeTitle: 'Activa el modo desarrollador',
    stepThree: 'En el gestor de extensiones, activa « Developer mode » o « Modo desarrollador ».',
    stepFourTitle: 'Carga la carpeta extraída',
    stepFour:
      'Pulsa « Load unpacked » o « Cargar descomprimida » y selecciona la carpeta con manifest.json.',
    arcFootnote: 'Arc usa extensiones de Chrome. Los nombres pueden variar según la versión.',
    openDocs: 'Documentación oficial',
    copied: 'Dirección copiada',
    copy: 'Copiar dirección',
    note: 'Actualización manual: conserva la carpeta extraída, sustituye los archivos en ESA MISMA carpeta, recarga la extensión y actualiza tus pestañas de X/Reddit. El ZIP no se actualiza automáticamente.',
    ios: 'En iPhone y Safari, usa la PWA con « Añadir a pantalla de inicio »: sin extensión de escritorio.',
    firstSaveTitle: 'Guarda tu primer artículo',
    firstSave:
      'Fija TheardX en la barra de extensiones, abre una publicación de X o Reddit y pulsa TheardX para guardarla en tu biblioteca.',
    reportIssue: '¿Algún problema? Informa del error',
  },
};

export function InstallGuide() {
  const { language } = useWebI18n();
  const labels = content[language as WebLanguage] ?? content.fr;
  const [browser, setBrowser] = useState<BrowserId>('chrome');
  const [copied, setCopied] = useState(false);
  const current = browsers.find((b) => b.id === browser)!;

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(current.address);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      id="installation"
      className="scroll-mt-20 rounded-2xl border border-line bg-surface p-5 text-fg shadow-sm sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <div className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[.14em] text-accent">
            <Puzzle size={15} />
            {labels.eyebrow}
          </div>
          <h2 className="mt-2 font-serif text-[24px] font-semibold leading-tight tracking-tight sm:text-[31px]">
            {labels.title}
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">{labels.description}</p>
        </div>

        <div
          role="tablist"
          aria-label={labels.select}
          className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-bg p-1"
        >
          {browsers.map((item) => (
            <button
              key={item.id}
              data-testid={`install-${item.id}`}
              role="tab"
              aria-selected={browser === item.id}
              type="button"
              onClick={() => {
                setBrowser(item.id);
                setCopied(false);
              }}
              className={`ts-focus min-h-9 rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition ${browser === item.id ? 'bg-accent text-accent-fg shadow-xs' : 'text-muted hover:bg-surface hover:text-fg'}`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <div role="tabpanel" aria-label={current.name} className="mt-6 grid gap-3.5 md:grid-cols-2">
        <div className="flex gap-3.5 rounded-xl border border-line bg-bg p-4">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent">
            1
          </span>
          <div className="min-w-0">
            <h3 className="text-[14px] font-semibold text-fg">{labels.stepOneTitle}</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">{labels.stepOne}</p>
            <a
              href="/downloads/threadshelf-extension.zip"
              download="theardx-extension.zip"
              className="ts-focus mt-3 inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-[12px] font-semibold text-accent-fg hover:opacity-95"
            >
              <Download size={14} />
              {labels.downloaded}
            </a>
          </div>
        </div>

        <div className="flex gap-3.5 rounded-xl border border-line bg-bg p-4">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent">
            2
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-[14px] font-semibold text-fg">{labels.stepTwoTitle}</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">{labels.stepTwo}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <code
                className="rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-[12.5px] font-semibold text-accent"
                data-testid="install-address"
              >
                {current.address}
              </code>
              <button
                type="button"
                onClick={copyAddress}
                className="ts-focus inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[12px] font-medium text-fg hover:bg-subtle"
              >
                {copied ? <Check size={13} className="text-success" /> : <Clipboard size={13} />}
                {copied ? labels.copied : labels.copy}
              </button>
            </div>
            {browser === 'brave' ? (
              <p className="mt-2 text-[12px] text-muted">{labels.braveTip}</p>
            ) : null}
            {browser === 'arc' ? (
              <p className="mt-2 text-[12px] text-muted">{labels.arcTip}</p>
            ) : null}
          </div>
        </div>

        <div className="flex gap-3.5 rounded-xl border border-line bg-bg p-4">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent">
            3
          </span>
          <div>
            <h3 className="text-[14px] font-semibold text-fg">{labels.stepThreeTitle}</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">{labels.stepThree}</p>
          </div>
        </div>

        <div className="flex gap-3.5 rounded-xl border border-line bg-bg p-4">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent">
            4
          </span>
          <div>
            <h3 className="text-[14px] font-semibold text-fg">{labels.stepFourTitle}</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">{labels.stepFour}</p>
            {browser === 'arc' ? (
              <p className="mt-2 text-[12px] text-muted">{labels.arcFootnote}</p>
            ) : null}
            <a
              href={current.docs}
              target="_blank"
              rel="noopener noreferrer"
              className="ts-focus mt-2.5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-accent hover:underline"
            >
              <ExternalLink size={13} />
              {labels.openDocs} · {current.name}
            </a>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <p className="flex gap-2.5 rounded-xl border border-line/70 bg-subtle/60 p-3.5 text-[12px] leading-relaxed text-muted">
          <FolderOpen size={15} className="mt-0.5 shrink-0 text-accent" />
          {labels.note}
        </p>
        <p className="flex gap-2.5 rounded-xl border border-line/70 bg-subtle/60 p-3.5 text-[12px] leading-relaxed text-muted">
          <Info size={15} className="mt-0.5 shrink-0 text-success" />
          {labels.ios}
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-success/25 bg-success/[0.06] p-4 sm:flex-row sm:items-center">
        <Check className="shrink-0 text-success" size={18} />
        <div className="min-w-0 flex-1">
          <h3 className="text-[13.5px] font-semibold text-fg">{labels.firstSaveTitle}</h3>
          <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">{labels.firstSave}</p>
        </div>
        <a
          href="https://github.com/lp460/TheardX/issues/new/choose"
          target="_blank"
          rel="noopener noreferrer"
          className="ts-focus inline-flex min-h-9 shrink-0 items-center gap-1.5 self-start rounded-lg border border-line bg-surface px-3 py-1.5 text-[12px] font-medium text-fg hover:bg-subtle sm:self-center"
        >
          <ExternalLink size={13} />
          {labels.reportIssue}
        </a>
      </div>
    </section>
  );
}
