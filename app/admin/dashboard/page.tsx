"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getAdminStats,
    getAgents,
    getReports,
    getToilets,
    assignReport,
    reviewReport,
    toggleArchiveReport
} from "@/actions/toilet.actions";
import Map from "@/components/Map";
import { toast } from "sonner";
import {
    Users,
    ClipboardList,
    MapPin,
    Activity,
    LogOut,
    ChevronRight,
    UserPlus,
    Crosshair,
    Sparkles
} from "lucide-react";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export default function AdminDashboard() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { data: session, isPending: sessionPending } = authClient.useSession();
    const [mapCenter, setMapCenter] = useState<[number, number] | undefined>(undefined);
    const [reviewFeedback, setReviewFeedback] = useState<{ [id: string]: string }>({});
    const [isArchiving, setIsArchiving] = useState(false); // Toggle to show/hide archives

    // Authentication & Authorization check
    useEffect(() => {
        if (!sessionPending && (!session || session.user.role !== "ADMIN")) {
            router.push("/");
        }
    }, [session, sessionPending, router]);

    // Queries
    const { data: stats } = useQuery({
        queryKey: ["adminStats"],
        queryFn: () => getAdminStats(),
    });

    const { data: agents } = useQuery({
        queryKey: ["agents"],
        queryFn: () => getAgents(),
    });

    const { data: reports } = useQuery({
        queryKey: ["reports"],
        queryFn: () => getReports(),
    });

    const { data: toilets } = useQuery({
        queryKey: ["toilets"],
        queryFn: () => getToilets(),
    });

    // Mutation for assignment
    const assignMutation = useMutation({
        mutationFn: ({ reportId, agentId }: { reportId: string, agentId: string }) =>
            assignReport(reportId, agentId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reports"] });
            toast.success("Agent assigné avec succès");
        },
        onError: () => toast.error("Erreur lors de l'assignation"),
    });

    const reviewMutation = useMutation({
        mutationFn: ({ reportId, status, feedback }: { reportId: string, status: "RESOLVED" | "REJECTED", feedback?: string }) =>
            reviewReport(reportId, status, feedback),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["reports"] });
            queryClient.invalidateQueries({ queryKey: ["adminStats"] });
            toast.success(data.status === "RESOLVED" ? "Rapport approuvé !" : "Rapport refusé");
        },
        onError: () => toast.error("Erreur lors de la revue"),
    });

    const archiveMutation = useMutation({
        mutationFn: ({ reportId, archived }: { reportId: string, archived: boolean }) =>
            toggleArchiveReport(reportId, archived),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reports"] });
            toast.success("Statut d'archivage mis à jour");
        },
    });

    if (sessionPending || !session) return null;

    const mapMarkers = toilets?.map(t => ({
        id: t.id,
        latitude: t.latitude,
        longitude: t.longitude,
        title: t.name,
        description: t.district,
        status: t.status
    })) || [];

    const adminName = session.user.name || "Administrateur";
    const adminInitial = adminName.charAt(0).toUpperCase();

    return (
        <main className="min-h-screen bg-[#fcfaf7] text-[#1a202c] font-sans relative">
            <div className="fixed inset-0 pointer-events-none opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/canvas-orange.png')]"></div>

            <div className="relative mx-auto max-w-7xl p-6 md:p-12 space-y-12">
                {/* Header */}
                <header className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between border-b-2 border-dashed border-[#1a202c]/10 pb-12">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-3 rounded-full bg-orange-50 px-4 py-2 border border-orange-100 shadow-sm">
                            <span className="h-2 w-2 rounded-full bg-orange-600 animate-pulse"></span>
                            <div className="flex items-center gap-2">
                                <Avatar className="h-6 w-6 border border-white">
                                    <AvatarImage src={session.user.image || ""} />
                                    <AvatarFallback className="text-[0.6rem] font-bold bg-orange-100 text-orange-700">{adminInitial}</AvatarFallback>
                                </Avatar>
                                <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-orange-900/60">
                                    Centre de Supervision · Yaoundé IV
                                </p>
                            </div>
                        </div>
                        <h1 className="text-5xl font-black tracking-tight text-[#1a202c] drop-shadow-sm">
                            Tableau de <span className="italic text-orange-950/80 underline decoration-orange-200 decoration-8 underline-offset-4">Pilotage</span>
                        </h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right hidden md:block">
                            <p className="text-xs font-black uppercase tracking-widest text-[#1a202c]/40">Connecté en tant que</p>
                            <p className="text-sm font-bold text-[#1a202c]">{adminName}</p>
                        </div>
                        <button
                            onClick={() => setIsArchiving(!isArchiving)}
                            className={`flex items-center gap-2 rounded-2xl px-6 py-3 text-xs font-bold uppercase tracking-wider transition-all shadow-sm active:scale-95 ${isArchiving ? 'bg-orange-600 text-white' : 'bg-white border-2 border-[#1a202c]/5 text-[#1a202c]/70 hover:bg-[#1a202c] hover:text-white'}`}
                        >
                            <ClipboardList className="h-4 w-4" />
                            {isArchiving ? "Voir les Actifs" : "Voir les Archives"}
                        </button>
                        <button
                            onClick={() => authClient.signOut({ fetchOptions: { onSuccess: () => router.push("/") } })}
                            className="group flex items-center gap-2 rounded-2xl bg-white border-2 border-[#1a202c]/5 px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#1a202c]/70 hover:bg-black hover:text-white transition-all shadow-sm active:scale-95"
                        >
                            <LogOut className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                            Déconnexion
                        </button>
                    </div>
                </header>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { label: "Points d'Eau", val: stats?.toiletCount || 0, icon: MapPin, color: "text-blue-600", bg: "bg-blue-50" },
                        { label: "Signaux Actifs", val: stats?.pendingReports || 0, icon: Activity, color: "text-red-600", bg: "bg-red-50" },
                        { label: "Agents Terrain", val: stats?.agentCount || 0, icon: Users, color: "text-green-600", bg: "bg-green-50" },
                        { label: "Alertes Critiques", val: 0, icon: ClipboardList, color: "text-orange-600", bg: "bg-orange-50" }
                    ].map((stat, i) => (
                        <div key={i} className={`${stat.bg} p-8 rounded-[2.5rem] border border-[#1a202c]/5 shadow-sm transition-all hover:scale-[1.02] hover:shadow-md relative group cursor-default`}>
                            <div className="flex items-start justify-between">
                                <stat.icon className={`h-6 w-6 ${stat.color} opacity-40`} />
                                <ChevronRight className="h-4 w-4 text-[#1a202c]/10 group-hover:translate-x-1 transition-transform" />
                            </div>
                            <div className="mt-4">
                                <p className="text-4xl font-black text-[#1a202c] leading-none mb-2">{stat.val}</p>
                                <p className="text-[0.65rem] font-black uppercase tracking-[0.2em] text-[#1a202c]/30">{stat.label}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Content: Map & Tasks */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 min-h-[600px]">
                    {/* Live Map Visualization */}
                    <div className="lg:col-span-7 flex flex-col space-y-4">
                        <div className="flex items-center justify-between px-4">
                            <h2 className="text-sm font-black uppercase tracking-[0.3em] text-[#1a202c]/40 flex items-center gap-2">
                                <MapPin className="h-4 w-4" /> Cartographie des Actifs
                            </h2>
                            <span className="text-[0.6rem] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full uppercase tracking-tighter">Live Sync</span>
                        </div>
                        <div className="flex-1 rounded-[3rem] border-8 border-white bg-white shadow-2xl overflow-hidden relative group">
                            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10"></div>
                            <Map markers={mapMarkers} center={mapCenter} />
                        </div>
                    </div>

                    {/* Task & Agent Management */}
                    <div className="lg:col-span-5 space-y-8">
                        {/* Reports List */}
                        <div className="space-y-6">
                            <h2 className="text-sm font-black uppercase tracking-[0.3em] text-[#1a202c]/40 flex items-center gap-2 px-2">
                                <ClipboardList className="h-4 w-4" /> Signalements Récents
                            </h2>
                            <div className="space-y-4 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
                                {reports?.length === 0 ? (
                                    <div className="p-12 border-2 border-dashed border-[#1a202c]/5 rounded-[2rem] text-center bg-orange-50/10">
                                        <p className="text-sm font-bold opacity-30 italic">Aucun signalement actif</p>
                                    </div>
                                ) : (
                                    reports?.filter(r => r.isArchived === isArchiving).map(report => (
                                        <div key={report.id} className="bg-white p-6 rounded-[2rem] border border-[#1a202c]/5 shadow-sm space-y-4 group hover:border-orange-200 transition-colors">
                                            <div
                                                className="flex items-start justify-between cursor-pointer"
                                                onClick={() => setMapCenter([report.toilet.latitude, report.toilet.longitude])}
                                            >
                                                <div className="space-y-1">
                                                    <p className="font-bold text-[#1a202c]">{report.toilet.name}</p>
                                                    <p className="text-[0.65rem] font-medium text-red-500 uppercase tracking-widest">{report.issueType}</p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-[0.5rem] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${report.status === 'PENDING' ? 'bg-red-50 text-red-600' :
                                                        report.status === 'SUBMITTED' ? 'bg-orange-600 text-white animate-pulse' :
                                                            report.status === 'REJECTED' ? 'bg-red-600 text-white' :
                                                                report.status === 'RESOLVED' ? 'bg-green-600 text-white' :
                                                                    'bg-orange-50 text-orange-600'}`}>
                                                        {report.status === 'SUBMITTED' ? 'À VALIDER' :
                                                            report.status === 'REJECTED' ? 'À REVOIR' :
                                                                report.status === 'RESOLVED' ? 'TERMINÉ' :
                                                                    report.status}
                                                    </span>
                                                    <div className="p-2 bg-[#fcfaf7] rounded-xl text-[#1a202c]/20 group-hover:text-orange-600 transition-colors">
                                                        <Crosshair className="h-4 w-4" />
                                                    </div>
                                                </div>
                                            </div>

                                            {report.status === "PENDING" && agents && (
                                                <div className="pt-2 border-t border-[#1a202c]/5 flex items-center gap-2">
                                                    <UserPlus className="h-4 w-4 text-[#1a202c]/20" />
                                                    <Select onValueChange={(agentId) => assignMutation.mutate({ reportId: report.id, agentId })}>
                                                        <SelectTrigger className="flex-1 bg-transparent border-none p-0 h-auto text-[0.7rem] font-bold text-[#1a202c]/60 hover:text-[#1a202c] transition-colors shadow-none focus:ring-0">
                                                            <SelectValue placeholder="Assigner un agent..." />
                                                        </SelectTrigger>
                                                        <SelectContent className="rounded-xl border-2 border-[#1a202c]/5 shadow-xl bg-white">
                                                            {agents.map(agent => (
                                                                <SelectItem
                                                                    key={agent.id}
                                                                    value={agent.id}
                                                                    className="font-bold text-[0.7rem] py-2 px-3 focus:bg-orange-50 focus:text-orange-950 rounded-lg"
                                                                >
                                                                    {agent.name}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            )}

                                            {report.status === "SUBMITTED" && (
                                                <div className="pt-4 border-t border-[#1a202c]/5 space-y-4">
                                                    <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-100/50 space-y-3">
                                                        <div>
                                                            <p className="text-[0.6rem] font-black uppercase text-orange-600 mb-1">Rapport de l'Agent :</p>
                                                            <p className="text-[0.7rem] font-medium text-orange-900 leading-relaxed italic">"{report.resolutionText}"</p>
                                                        </div>
                                                        {report.aiSuggestions && (
                                                            <div className="pt-3 border-t border-orange-200/50">
                                                                <p className="text-[0.6rem] font-black uppercase text-green-700 mb-1 flex items-center gap-1">
                                                                    <Sparkles className="h-3 w-3" /> Analyse IA Terrain :
                                                                </p>
                                                                <p className="text-[0.65rem] font-medium text-green-900/70 whitespace-pre-wrap">{report.aiSuggestions}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <textarea
                                                            placeholder="Commentaires (nécessaire si refus)..."
                                                            className="w-full bg-[#fcfaf7] border-2 border-[#1a202c]/5 rounded-xl p-3 text-[0.7rem] font-medium placeholder:text-[#1a202c]/20 outline-none focus:border-orange-200 transition-colors"
                                                            value={reviewFeedback[report.id] || ""}
                                                            onChange={(e) => setReviewFeedback(prev => ({ ...prev, [report.id]: e.target.value }))}
                                                        />
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => reviewMutation.mutate({ reportId: report.id, status: "REJECTED", feedback: reviewFeedback[report.id] })}
                                                                disabled={!reviewFeedback[report.id] || reviewMutation.isPending}
                                                                className="flex-1 bg-red-100 hover:bg-red-200 text-red-600 text-[0.6rem] font-black uppercase tracking-widest py-2 rounded-lg transition-all disabled:opacity-50"
                                                            >
                                                                Refuser
                                                            </button>
                                                            <button
                                                                onClick={() => reviewMutation.mutate({ reportId: report.id, status: "RESOLVED", feedback: reviewFeedback[report.id] })}
                                                                disabled={reviewMutation.isPending}
                                                                className="flex-1 bg-green-600 hover:bg-green-700 text-white text-[0.6rem] font-black uppercase tracking-widest py-2 rounded-lg transition-all shadow-lg shadow-green-100"
                                                            >
                                                                Approuver
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {report.status === "RESOLVED" && (
                                                <div className="pt-4 border-t border-[#1a202c]/5 flex items-center justify-between gap-4">
                                                    <div className="flex-1">
                                                        <p className="text-[0.6rem] font-black uppercase text-green-600 mb-1">Intervention Validée</p>
                                                        {report.isArchived ? (
                                                            <span className="text-[0.5rem] font-bold bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full uppercase">Archivé</span>
                                                        ) : (
                                                            <span className="text-[0.5rem] font-bold bg-green-50 text-green-600 px-2 py-0.5 rounded-full uppercase">Actif</span>
                                                        )}
                                                    </div>
                                                    <button
                                                        onClick={() => archiveMutation.mutate({ reportId: report.id, archived: !report.isArchived })}
                                                        className="px-4 py-2 rounded-lg border-2 border-[#1a202c]/5 text-[0.6rem] font-black uppercase tracking-widest hover:bg-[#1a202c] hover:text-white transition-all"
                                                    >
                                                        {report.isArchived ? "Désarchiver" : "Archiver"}
                                                    </button>
                                                </div>
                                            )}

                                            {report.assignedAgent && (
                                                <div className="pt-2 border-t border-[#1a202c]/5 flex items-center gap-3">
                                                    <Avatar className="h-6 w-6">
                                                        <AvatarImage src={report.assignedAgent.image || ""} />
                                                        <AvatarFallback className="text-[0.5rem] bg-orange-50 text-orange-700">{(report.assignedAgent.name || "A").charAt(0)}</AvatarFallback>
                                                    </Avatar>
                                                    <p className="text-[0.65rem] font-bold text-[#1a202c]/40 uppercase tracking-widest">Agent : <span className="text-[#1a202c] text-[0.7rem]">{report.assignedAgent.name}</span></p>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Agents Section */}
                        <div className="space-y-6">
                            <h2 className="text-sm font-black uppercase tracking-[0.3em] text-[#1a202c]/40 flex items-center gap-2 px-2">
                                <Users className="h-4 w-4" /> Effectifs sur le Terrain
                            </h2>
                            <div className="flex flex-wrap gap-4">
                                {agents?.map(agent => (
                                    <div key={agent.id} className="flex items-center gap-3 bg-white pl-1 pr-4 py-1 rounded-2xl border border-[#1a202c]/5 shadow-sm hover:shadow-md transition-shadow">
                                        <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                                            <AvatarImage src={agent.image || ""} />
                                            <AvatarFallback className="bg-green-50 text-green-700 font-bold">{(agent.name || "A").charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div className="leading-tight">
                                            <p className="text-xs font-black text-[#1a202c]">{(agent.name || "Agent").split(' ')[0]}</p>
                                            <p className="text-[0.55rem] font-black uppercase tracking-tighter text-green-600/60">Disponible</p>
                                        </div>
                                    </div>
                                ))}
                                {agents?.length === 0 && (
                                    <p className="text-[0.65rem] font-bold opacity-20 italic">Aucun agent enregistré</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(26, 32, 44, 0.05); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(26, 32, 44, 0.1); }
            `}</style>
        </main>
    );
}
