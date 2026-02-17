"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function OnboardingPage() {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!isPending && !session) {
            router.push("/");
        }
        if (session?.user?.onboardingCompleted) {
            // Redirect based on role if already completed
            const role = session.user.role;
            if (role === "ADMIN") router.push("/admin/dashboard");
            else if (role === "AGENT") router.push("/agent/dashboard");
            else router.push("/");
        }
    }, [session, isPending, router]);

    const handleRoleSelection = async (role: "AGENT" | "CITIZEN") => {
        setLoading(true);
        try {
            await authClient.updateUser({
                role,
                onboardingCompleted: true,
            });

            if (role === "AGENT") {
                router.push("/agent/dashboard");
            } else {
                router.push("/");
            }
        } catch (error) {
            console.error("Error during onboarding:", error);
        } finally {
            setLoading(false);
        }
    };

    if (isPending || !session) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#fcfaf7]">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1a202c]/10 border-t-[#1a202c]"></div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#fcfaf7] text-[#1a202c] font-sans relative overflow-hidden flex items-center justify-center px-6">
            <div className="fixed inset-0 pointer-events-none opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/canvas-orange.png')]"></div>

            <div className="relative max-w-2xl w-full">
                <div className="text-center space-y-6 mb-12">
                    <div className="inline-flex items-center gap-3 rounded-full bg-[#f3f0e8] px-4 py-1.5 border border-[#1a202c]/5">
                        <span className="h-1.5 w-1.5 rounded-full bg-orange-600/60 transition-pulse"></span>
                        <p className="text-[0.65rem] font-bold uppercase tracking-[0.3em] text-[#1a202c]/60">
                            Bienvenue, voyageur
                        </p>
                    </div>
                    <h1 className="text-4xl font-black tracking-tight text-[#1a202c]">
                        Choisissez votre <span className="italic border-b-4 border-orange-200">parcours</span>
                    </h1>
                    <p className="text-lg text-[#1a202c]/60 font-medium">
                        Comment souhaitez-vous contribuer à la vie de Yaoundé IV aujourd'hui ?
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Option CITOYEN */}
                    <button
                        onClick={() => handleRoleSelection("CITIZEN")}
                        disabled={loading}
                        className="group relative transition-transform hover:-translate-y-2 active:scale-95 text-left"
                    >
                        <div className="absolute -inset-2 rotate-1 rounded-3xl bg-orange-100/40 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="relative rounded-3xl border-2 border-[#1a202c]/5 bg-white p-8 shadow-sm transition-all hover:border-orange-200 hover:shadow-xl">
                            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-3xl">
                                👋
                            </div>
                            <h3 className="mb-3 text-xl font-black uppercase tracking-wider text-[#1a202c]">Citoyen</h3>
                            <p className="text-sm font-medium leading-relaxed text-[#1a202c]/50">
                                Je veux utiliser la carte, signaler des problèmes et aider ma communauté.
                            </p>
                        </div>
                    </button>

                    {/* Option AGENT */}
                    <button
                        onClick={() => handleRoleSelection("AGENT")}
                        disabled={loading}
                        className="group relative transition-transform hover:-translate-y-2 active:scale-95 text-left"
                    >
                        <div className="absolute -inset-2 -rotate-1 rounded-3xl bg-orange-100/40 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="relative rounded-3xl border-2 border-[#1a202c]/5 bg-white p-8 shadow-sm transition-all hover:border-orange-200 hover:shadow-xl">
                            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-3xl">
                                🛠️
                            </div>
                            <h3 className="mb-3 text-xl font-black uppercase tracking-wider text-[#1a202c]">Agent</h3>
                            <p className="text-sm font-medium leading-relaxed text-[#1a202c]/50">
                                Je fais partie de l'équipe de maintenance et je souhaite gérer les interventions terrain.
                            </p>
                        </div>
                    </button>
                </div>

                {loading && (
                    <div className="mt-12 flex justify-center">
                        <div className="flex items-center gap-3 text-sm font-bold text-orange-950/40 animate-pulse">
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-orange-950/10 border-t-orange-950/40"></div>
                            Préparation de votre carnet...
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
