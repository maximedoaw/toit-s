"use client";

import Map from "@/components/Map";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { ChevronRight } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthDialog } from "@/components/AuthDialog";
import { getToilets } from "@/actions/toilet.actions";
import { useQuery } from "@tanstack/react-query";

const explorerFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-explorer",
});

const uiFont = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ui",
});

export default function Home() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const [mapCenter, setMapCenter] = useState<[number, number] | undefined>(undefined);

  const { data: toilets } = useQuery({
    queryKey: ["toilets"],
    queryFn: () => getToilets(),
  });

  useEffect(() => {
    if (session?.user && !session.user.onboardingCompleted) {
      router.push("/onboarding");
    }
  }, [session, router]);

  const handleLogin = async (provider: 'google' | 'github') => {
    await authClient.signIn.social({
      provider,
      callbackURL: "/",
    });
  };

  // @ts-ignore
  const role = session?.user?.role;

  const dashboardPath = role === "ADMIN"
    ? "/admin/dashboard"
    : role === "AGENT"
      ? "/agent/dashboard"
      : role === "CITIZEN"
        ? "/citizen/dashboard"
        : null;

  const mapMarkers = toilets?.map(t => ({
    id: t.id,
    latitude: t.latitude,
    longitude: t.longitude,
    title: t.name,
    description: t.district,
    status: t.status
  })) || [];

  return (
    <main
      className={`min-h-screen bg-[#fcfaf7] text-[#1a202c] ${uiFont.variable} ${explorerFont.variable} font-sans selection:bg-orange-100 relative overflow-hidden`}
    >
      {/* Texture de papier subtile en arrière-plan */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/canvas-orange.png')]"></div>

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col gap-10 px-6 py-10 md:px-12 lg:py-16">
        {/* Header - Style Journal de Bord */}
        <header className="flex flex-col items-start justify-between gap-6 border-b-2 border-dashed border-[#1a202c]/10 pb-10 md:flex-row md:items-end">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-3 rounded-full bg-[#f3f0e8] px-4 py-1.5 border border-[#1a202c]/5">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-600/60 transition-pulse"></span>
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.3em] text-[#1a202c]/60">
                Notes de terrain · Expédition 2026
              </p>
            </div>
            <h1 className="font-explorer text-4xl font-bold tracking-tight text-[#1a202c] md:text-5xl">
              Carnet de Yaoundé <span className="italic font-normal opacity-70 border-b-2 border-orange-200">IV</span>
            </h1>
            <p className="text-sm font-medium text-[#1a202c]/50 max-w-md italic">
              « Un relevé cartographique des points d&apos;eau, partagé pour le bien de tous les voyageurs urbains. »
            </p>
          </div>

          <div className="flex items-center gap-4">
            {isPending ? (
              <div className="h-10 w-24 animate-pulse rounded-xl bg-[#1a202c]/5"></div>
            ) : session ? (
              <div className="flex items-center gap-4">
                {dashboardPath && (
                  <button
                    onClick={() => router.push(dashboardPath)}
                    className="rounded-xl bg-[#1a202c] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#fcfaf7] shadow-lg transition hover:bg-[#2d3748] active:scale-95"
                  >
                    Mon Dashboard
                  </button>
                )}
                <button
                  onClick={() => authClient.signOut({ fetchOptions: { onSuccess: () => router.refresh() } })}
                  className="rounded-xl border border-[#1a202c]/10 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1a202c]/70 hover:bg-black hover:text-white transition"
                >
                  Déconnection
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <AuthDialog trigger={
                  <button className="rounded-xl border border-[#1a202c]/10 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1a202c]/70 transition hover:bg-[#1a202c]/5 active:scale-95">
                    Se connecter
                  </button>
                } />
                <AuthDialog trigger={
                  <button className="rounded-xl bg-[#1a202c] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#fcfaf7] shadow-lg shadow-black/10 transition hover:bg-[#2d3748] active:scale-95">
                    Rejoindre l&apos;équipage
                  </button>
                } />
              </div>
            )}
          </div>
        </header>

        <div className="grid flex-1 gap-16 lg:grid-cols-12">
          {/* Main Content */}
          <section className="space-y-12 lg:col-span-12 xl:col-span-5 text-left">
            <div className="space-y-6">
              <h2 className="font-explorer text-5xl font-bold leading-[1.1] text-[#1a202c] md:text-6xl">
                Explorer <br />
                <span className="text-orange-950/80 underline decoration-orange-200 decoration-8 underline-offset-4">le quotidien.</span>
              </h2>
              <p className="max-w-xl text-lg leading-relaxed text-[#1a202c]/70 font-medium">
                Parce qu&apos;une ville plus humaine commence par des besoins simples. Voici notre humble contribution pour naviguer dans le 4ème arrondissement de Yaoundé avec sérénité.
              </p>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <button
                onClick={() => window.scrollTo({ top: document.querySelector('#map-area')?.getBoundingClientRect().top ?? 0 + window.scrollY - 100, behavior: 'smooth' })}
                className="group relative rounded-xl bg-[#1a202c] px-10 py-5 text-sm font-black uppercase tracking-[0.2em] text-[#fcfaf7] shadow-xl shadow-black/10 transition-all hover:bg-black active:translate-y-1"
              >
                Ouvrir la carte
              </button>
              <button className="rounded-xl border-2 border-[#1a202c] px-10 py-5 text-sm font-black uppercase tracking-[0.2em] text-[#1a202c] transition-all hover:bg-[#1a202c]/5 active:translate-y-1">
                Le manifeste
              </button>
            </div>

            {/* Exploratory Toilet List */}
            <div className="space-y-6 pt-8">
              <h3 className="text-[0.6rem] font-black uppercase tracking-[0.3em] text-[#1a202c]/30 flex items-center gap-3">
                <span className="h-1 w-8 bg-orange-200"></span> Lieux Relevés
              </h3>
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                {toilets?.map(toilet => (
                  <div
                    key={toilet.id}
                    onClick={() => {
                      setMapCenter([toilet.latitude, toilet.longitude]);
                      document.querySelector('#map-area')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="group flex items-center justify-between p-6 bg-white border border-[#1a202c]/5 rounded-3xl cursor-pointer hover:border-orange-200 hover:shadow-lg transition-all"
                  >
                    <div className="space-y-1">
                      <p className="text-[0.6rem] font-bold text-orange-900/40 uppercase tracking-widest">{toilet.district}</p>
                      <p className="font-bold text-[#1a202c]">{toilet.name}</p>
                    </div>
                    <div className="h-10 w-10 rounded-2xl bg-orange-50/50 flex items-center justify-center text-orange-950/20 group-hover:bg-orange-600 group-hover:text-white transition-all">
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </div>
                ))}
                {(!toilets || toilets.length === 0) && (
                  <p className="italic text-[#1a202c]/30 text-sm py-4">Recherche de points d'eau...</p>
                )}
              </div>
            </div>

            {/* Status Grid - Plus organique */}
            <div className="grid grid-cols-1 gap-6 pt-6 sm:grid-cols-3">
              {[
                { label: "Vue", text: "Un regard porté sur Yaoundé IV." },
                { label: "Boussole", text: "Points de repère sanitaires." },
                { label: "Esprit", text: "Au service de la communauté." }
              ].map((item, i) => (
                <div key={i} className="group relative">
                  <div className="absolute -inset-1 rotate-1 rounded-2xl bg-orange-100/40 transition group-hover:rotate-2"></div>
                  <div className="relative rounded-2xl border border-[#1a202c]/10 bg-white/10 backdrop-blur-sm p-6 shadow-sm ring-1 ring-[#1a202c]/5">
                    <p className="mb-2 text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/40">
                      {item.label}
                    </p>
                    <p className="text-xs font-bold leading-relaxed text-[#1a202c]">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Immersive Map Area */}
          <section className="lg:col-span-12 xl:col-span-7">
            <div className="relative">
              {/* Éléments de décoration "humains" */}
              <div className="absolute -top-6 -right-6 z-10 h-20 w-20 -rotate-12 transform">
                <div className="h-full w-full rounded-lg bg-orange-50/80 border-2 border-dashed border-orange-200 p-2 shadow-sm flex items-center justify-center text-[0.5rem] font-black text-orange-900/30 uppercase tracking-tighter text-center leading-none">
                  Relevé <br /> Certifié
                </div>
              </div>

              <div id="map-area" className="overflow-hidden rounded-[2.5rem] border-8 border-white bg-white shadow-[0_40px_80px_-15px_rgba(0,0,0,0.12)] transition-transform hover:scale-[1.002] duration-500">
                <div className="flex bg-[#f3f0e8] border-b border-[#1a202c]/5 px-8 py-4 items-center justify-between">
                  <div className="flex items-center gap-3 text-orange-900/40">
                    <span className="text-xs">📜</span>
                    <span className="text-[0.6rem] font-black uppercase tracking-[0.2em]">NAVIGATION ACTIVE : SECTEUR IV</span>
                  </div>
                  <span className="text-[0.55rem] font-mono font-bold text-[#1a202c]/20 tracking-wider items-center flex gap-4">
                    <span>YAO_4.DATA</span>
                    <span className="h-1 w-1 rounded-full bg-[#1a202c]/10"></span>
                    <span>2026_TRACK</span>
                  </span>
                </div>
                <div className="relative h-[600px]">
                  <Map markers={mapMarkers} center={mapCenter} />
                </div>
              </div>

              {/* Légende type papier */}
              <div className="mt-8 flex items-center justify-between gap-6 border-t-2 border-dashed border-[#1a202c]/10 pt-8">
                <div className="flex items-center gap-5">
                  <div className="h-12 w-12 flex-shrink-0 animate-pulse rounded-full bg-orange-50 flex items-center justify-center border border-orange-100 italic font-explorer text-orange-900">
                    !
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-[#1a202c]/40 mb-1">Localisation Actuelle</p>
                    <p className="text-xs font-bold text-[#1a202c]/60 max-w-[250px] leading-relaxed">
                      Centré sur le cœur de l&apos;arrondissement IV. Déplacez-vous librement dans la cité.
                    </p>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end gap-1">
                  <p className="font-explorer text-xl italic text-[#1a202c]/30">Expédition Yaoundé IV</p>
                  <p className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/10 bg-[#1a202c]/5 px-2 py-0.5 rounded">Relevé n°0842-IV</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

