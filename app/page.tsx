import Map from "@/components/Map";
import dynamic from "next/dynamic";
import { Cormorant_Garamond } from "next/font/google";

const explorerFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});


export default function Home() {
  return (
    <main
      className={`min-h-screen bg-linear-to-b from-sky-100 via-sky-200 to-sky-400 text-sky-950 ${explorerFont.className}`}
    >
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-10 px-4 py-10 md:px-8 lg:px-12 lg:py-16">
        {/* Bandeau supérieur type carnet de bord */}
        <header className="flex items-center justify-between rounded-3xl border border-sky-300/60 bg-sky-50/70 px-5 py-3 shadow-sm shadow-sky-900/10 backdrop-blur">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-sky-900/70">
              Journal de navigation urbaine
            </p>
            <h1 className="text-xl font-semibold leading-tight text-sky-950">
              Cartographie des toilettes – Yaoundé
            </h1>
          </div>
          <div className="hidden text-right text-xs md:block">
            <p className="uppercase tracking-[0.35em] text-sky-900/70">
              Yaoundé, Cameroun
            </p>
            <p className="text-sky-900/70">3.848° N · 11.502° E</p>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-10 lg:flex-row">
          {/* Zone texte / héro */}
          <section className="flex-1 space-y-6">
            <p className="text-sm uppercase tracking-[0.4em] text-sky-950/70">
              Cap sur les sanitaires
            </p>
            <h2 className="text-4xl font-semibold leading-tight md:text-5xl">
              Une carte d&apos;explorateur pour la ville de Yaoundé.
            </h2>
            <p className="max-w-xl text-lg text-sky-950/80">
              Visualise les points d&apos;intérêt sanitaires de la capitale
              camerounaise comme un navigateur lit une carte maritime : claire,
              précise, prête à guider chaque déplacement.
            </p>

            <div className="flex flex-wrap gap-4">
              <button className="rounded-full bg-sky-800 px-7 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-sky-50 shadow-lg shadow-sky-900/40 transition hover:bg-sky-900">
                Explorer la carte
              </button>
              <button className="rounded-full border border-sky-900/40 bg-sky-100/40 px-7 py-3 text-sm font-medium uppercase tracking-[0.18em] text-sky-950/90 shadow-sm shadow-sky-900/10 transition hover:bg-sky-100/80">
                Consulter le journal de bord
              </button>
            </div>

            <div className="mt-4 grid gap-3 text-sm text-sky-950/80 sm:grid-cols-3">
              <div className="rounded-2xl border border-sky-300/60 bg-sky-100/60 px-4 py-3 shadow-sm shadow-sky-900/10">
                <p className="text-[0.7rem] uppercase tracking-[0.3em] text-sky-900/60">
                  Vue
                </p>
                <p className="text-sm font-semibold">
                  Panorama urbain concentré sur Yaoundé.
                </p>
              </div>
              <div className="rounded-2xl border border-sky-300/60 bg-sky-100/60 px-4 py-3 shadow-sm shadow-sky-900/10">
                <p className="text-[0.7rem] uppercase tracking-[0.3em] text-sky-900/60">
                  Orientation
                </p>
                <p className="text-sm font-semibold">
                  Coordonnées géographiques précises prêtes pour la navigation.
                </p>
              </div>
              <div className="rounded-2xl border border-sky-300/60 bg-sky-100/60 px-4 py-3 shadow-sm shadow-sky-900/10">
                <p className="text-[0.7rem] uppercase tracking-[0.3em] text-sky-900/60">
                  Mission
                </p>
                <p className="text-sm font-semibold">
                  Base cartographique pour vos futures explorations de données.
                </p>
              </div>
            </div>
          </section>

          {/* Zone carte */}
          <section className="flex-1">
            <div className="relative rounded-3xl border border-sky-300/70 bg-sky-50/80 p-3 shadow-2xl shadow-sky-900/40 backdrop-blur">
              <div className="pointer-events-none absolute inset-x-8 top-4 flex items-center justify-between text-[0.65rem] font-medium uppercase tracking-[0.25em] text-sky-900/70">
                <span>Feuille de route</span>
                <span>Yaoundé · OSM</span>
              </div>
              <div className="mt-8 overflow-hidden rounded-2xl">
                <Map />
              </div>
            </div>
            <p className="mt-3 text-right text-xs italic text-sky-950/80">
              Carte centrée sur Yaoundé, Cameroun (3.848° N · 11.502° E).
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

