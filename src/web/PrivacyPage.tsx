import { ArrowLeft, Cloud, HardDrive, Languages, LockKeyhole, Share2, ShieldCheck } from 'lucide-react';
import { LogoMark } from '@/components/Logo';
import { LanguageSelector, useWebI18n, type WebLanguage } from './i18n';

const copy = {
  fr: {
    back: 'Retour à l’accueil',
    eyebrow: 'Confidentialité & données',
    title: 'Politique de confidentialité de TheardX',
    updated: 'Dernière mise à jour : décembre 2026',
    intro:
      'TheardX est conçu pour que votre bibliothèque vous appartienne. Aucune télémétrie, aucun traceur publicitaire et aucune vente de données.',
    sections: [
      {
        icon: HardDrive,
        title: '1. Stockage local sur votre appareil',
        body: 'Vos threads, articles, notes personnelles, surlignages, collections et préférences sont enregistrés localement dans votre navigateur (IndexedDB et stockage local). L’application reste lisible hors ligne sans compte.',
      },
      {
        icon: Cloud,
        title: '2. Synchronisation facultative (Google Drive ou GitHub)',
        body: 'Si vous choisissez de vous connecter avec Google, TheardX demande uniquement le périmètre minimal Google Drive « drive.file » afin de créer et mettre à jour ses propres sauvegardes dans votre dossier TheardX — l’application ne peut pas lire vos autres fichiers Drive. Par défaut, la synchronisation Drive fonctionne en mode standard ; vous pouvez activer à tout moment le chiffrement de bout en bout côté client (AES-GCM + phrase secrète) dans Paramètres → Sécurité avancée. Si vous utilisez GitHub, la synchronisation se fait dans votre propre dépôt privé.',
      },
      {
        icon: Languages,
        title: '3. Traduction gratuite et locale',
        body: 'Sur Google Chrome (138+), la traduction utilise l’API intégrée au navigateur : aucun texte ne quitte votre ordinateur. Sur les autres navigateurs (Safari, Firefox, Arc, Brave, Edge), le moteur local Bergamot WASM télécharge uniquement les fichiers binaires des modèles de langue (vérifiés par empreinte SHA-256) sur votre appareil et traduit localement sans jamais transmettre le texte de vos articles. Si vous activez explicitement la traduction cloud de secours, seuls les passages à traduire sont transmis au fournisseur IA via Vercel AI Gateway.',
      },
      {
        icon: Share2,
        title: '4. Liens de partage privés',
        body: 'Le partage d’un article ou d’une collection est toujours déclenché par votre action explicite. Vos notes personnelles et favoris ne sont jamais inclus par défaut, et vous pouvez révoquer un lien de partage à tout moment.',
      },
      {
        icon: LockKeyhole,
        title: '5. Sécurité des sessions et révocation',
        body: 'Les cookies de session web sont HttpOnly, chiffrés (AES-GCM), Secure en HTTPS et limités au domaine de TheardX. Vous pouvez supprimer vos données locales depuis Paramètres → Effacer la bibliothèque, supprimer le dossier TheardX dans votre Google Drive ou dépôt GitHub, et révoquer l’accès de TheardX à tout moment depuis les paramètres de votre compte Google ou GitHub.',
      },
      {
        icon: ShieldCheck,
        title: '6. Contact & signalement',
        body: 'Pour toute question relative à vos données ou pour signaler un problème de confidentialité, ouvrez un ticket sur le dépôt GitHub officiel du projet.',
      },
    ],
    report: 'Signaler un problème ou poser une question',
    footer: 'TheardX — projet indépendant, non affilié à X ni à Reddit.',
  },
  en: {
    back: 'Back to home',
    eyebrow: 'Privacy & data',
    title: 'TheardX Privacy Policy',
    updated: 'Last updated: December 2026',
    intro:
      'TheardX is built so your library stays yours. No analytics, no ad trackers, and no selling of user data.',
    sections: [
      {
        icon: HardDrive,
        title: '1. Local storage on your device',
        body: 'Your saved threads, articles, personal notes, highlights, collections and preferences are stored locally in your browser (IndexedDB and local storage). Your library remains readable offline.',
      },
      {
        icon: Cloud,
        title: '2. Optional sync (Google Drive or GitHub)',
        body: 'If you sign in with Google, TheardX requests only the minimal “drive.file” Google Drive scope so it can manage its own backup files inside your TheardX folder — it cannot browse or read unrelated Drive files. By default, Google Drive sync runs in standard mode; you can enable client-side end-to-end encryption (AES-GCM + passphrase) anytime in Settings → Advanced security. If you sign in with GitHub, sync uses your own private repository.',
      },
      {
        icon: Languages,
        title: '3. Free on-device translation',
        body: 'On Google Chrome (138+), translation uses the browser’s built-in Translator API: no post text leaves your device. On other browsers (Safari, Firefox, Arc, Brave, Edge), the local Bergamot WASM engine downloads only verified language model binaries (checked with SHA-256) and translates locally without sending your text anywhere. If you explicitly opt in to cloud fallback translation, only the requested text segments are sent via Vercel AI Gateway.',
      },
      {
        icon: Share2,
        title: '4. Private, revocable share links',
        body: 'Sharing an article or collection only happens when you explicitly request it. Private notes and favorites are never shared by default, and any share link can be revoked at any time.',
      },
      {
        icon: LockKeyhole,
        title: '5. Session security & revocation',
        body: 'Web session cookies are HttpOnly, AES-GCM encrypted, Secure over HTTPS and scoped to TheardX. You can wipe local data in Settings → Clear entire library, remove the TheardX folder in Google Drive or your GitHub repository, and revoke access anytime in your Google or GitHub account settings.',
      },
      {
        icon: ShieldCheck,
        title: '6. Contact & reporting',
        body: 'For any privacy question or security report, please open an issue on the official project repository on GitHub.',
      },
    ],
    report: 'Report an issue or ask a question',
    footer: 'TheardX — an independent project, not affiliated with X or Reddit.',
  },
  es: {
    back: 'Volver al inicio',
    eyebrow: 'Privacidad y datos',
    title: 'Política de privacidad de TheardX',
    updated: 'Última actualización: diciembre de 2026',
    intro:
      'TheardX está diseñado para que tu biblioteca sea siempre tuya. Sin telemetría, sin rastreadores publicitarios y sin venta de datos.',
    sections: [
      {
        icon: HardDrive,
        title: '1. Almacenamiento local en tu dispositivo',
        body: 'Tus hilos, artículos, notas personales, destacados, colecciones y preferencias se guardan localmente en tu navegador (IndexedDB y almacenamiento local) y siguen disponibles sin conexión.',
      },
      {
        icon: Cloud,
        title: '2. Sincronización opcional (Google Drive o GitHub)',
        body: 'Si inicias sesión con Google, TheardX solicita únicamente el permiso mínimo «drive.file» de Google Drive para gestionar sus propias copias en la carpeta TheardX, sin poder leer otros archivos de tu Drive. De forma predeterminada funciona en modo estándar y puedes activar el cifrado de extremo a extremo (AES-GCM + frase secreta) en Ajustes → Seguridad avanzada. Con GitHub se utiliza tu repositorio privado.',
      },
      {
        icon: Languages,
        title: '3. Traducción gratuita y local',
        body: 'En Google Chrome (138+), se utiliza la API integrada del navegador sin enviar ningún texto. En otros navegadores (Safari, Firefox, Arc, Brave, Edge), el motor local Bergamot WASM descarga únicamente los modelos verificados mediante SHA-256 y traduce localmente en tu dispositivo. Solo si activas explícitamente la traducción en la nube se envían los textos seleccionados a través de Vercel AI Gateway.',
      },
      {
        icon: Share2,
        title: '4. Enlaces de compartición privados',
        body: 'Compartir un artículo o una colección requiere tu acción explícita. Tus notas privadas y favoritos no se publican por defecto y puedes revocar cualquier enlace cuando quieras.',
      },
      {
        icon: LockKeyhole,
        title: '5. Seguridad de sesiones y revocación',
        body: 'Las cookies de sesión son HttpOnly, cifradas con AES-GCM y Secure en HTTPS. Puedes borrar tus datos locales desde Ajustes, eliminar la carpeta TheardX en Google Drive o GitHub y revocar el acceso en cualquier momento desde tu cuenta de Google o GitHub.',
      },
      {
        icon: ShieldCheck,
        title: '6. Contacto e incidencias',
        body: 'Para cualquier duda sobre privacidad o para informar de un problema, abre una incidencia en el repositorio oficial de GitHub.',
      },
    ],
    report: 'Informar de un problema o hacer una pregunta',
    footer: 'TheardX — proyecto independiente, no afiliado a X ni a Reddit.',
  },
} as const;

export function PrivacyPage() {
  const { language } = useWebI18n();
  const c = copy[(language || 'fr') as WebLanguage] ?? copy.fr;

  return (
    <div className="min-h-[100dvh] bg-bg text-fg">
      <header className="sticky top-0 z-30 border-b border-line/80 bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-4 sm:px-8">
          <a
            href="/"
            className="ts-focus inline-flex items-center gap-2 rounded-xl text-sm font-semibold text-fg hover:text-accent"
          >
            <ArrowLeft size={16} />
            <LogoMark size={24} />
            <span>TheardX</span>
          </a>
          <LanguageSelector />
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-8 sm:py-14">
        <span className="text-[11.5px] font-semibold uppercase tracking-[.16em] text-accent">
          {c.eyebrow}
        </span>
        <h1 className="mt-2 font-serif text-[30px] font-semibold leading-tight tracking-[-0.025em] text-fg sm:text-[40px]">
          {c.title}
        </h1>
        <p className="mt-2 text-xs text-faint">{c.updated}</p>
        <p className="mt-5 max-w-2xl text-[15.5px] leading-relaxed text-muted">{c.intro}</p>

        <div className="mt-8 space-y-4">
          {c.sections.map(({ icon: Icon, title, body }) => (
            <section
              key={title}
              className="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6"
            >
              <h2 className="flex items-center gap-2.5 text-[16px] font-semibold text-fg">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <Icon size={17} />
                </span>
                {title}
              </h2>
              <p className="mt-3 text-[14px] leading-7 text-muted">{body}</p>
            </section>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-sm">
          <a
            href="/"
            className="ts-focus inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
          >
            <ArrowLeft size={15} />
            {c.back}
          </a>
          <a
            href="https://github.com/lp460/TheardX/issues/new/choose"
            target="_blank"
            rel="noopener noreferrer"
            className="ts-focus font-medium text-muted underline-offset-4 hover:text-fg hover:underline"
          >
            {c.report}
          </a>
        </div>
        <p className="mt-6 text-xs text-faint">{c.footer}</p>
      </main>
    </div>
  );
}
