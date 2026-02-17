"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getReports,
    getToilets,
    createReport,
    acceptReport,
    submitResolutionReport,
    saveFinalReportFeedback
} from "@/actions/toilet.actions";
import Map from "@/components/Map";
import { toast } from "sonner";
import {
    ClipboardList,
    MapPin,
    Plus,
    LogOut,
    ChevronRight,
    AlertTriangle,
    CheckCircle2,
    Sparkles,
    Loader2,
    Leaf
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
import { generateMaintenanceSuggestions } from "@/actions/ai.actions";

export default function AgentDashboard() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { data: session, isPending: sessionPending } = authClient.useSession();
    const [showReportForm, setShowReportForm] = useState(false);
    const [mapCenter, setMapCenter] = useState<[number, number] | undefined>(undefined);

    // Form state
    const [selectedToilet, setSelectedToilet] = useState("");
    const [issueType, setIssueType] = useState("DIRTY");
    const [description, setDescription] = useState("");
    const [toiletStatus, setToiletStatus] = useState("FUNCTIONAL");

    // Resolution state
    const [reportingFor, setReportingFor] = useState<string | null>(null);
    const [resolutionText, setResolutionText] = useState("");
    const [aiSuggestions, setAiSuggestions] = useState<string | null>(null);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [viewingFeedbackFor, setViewingFeedbackFor] = useState<string | null>(null);

    useEffect(() => {
        if (!sessionPending && (!session || session.user.role !== "AGENT")) {
            router.push("/");
        }
    }, [session, sessionPending, router]);

    // Queries
    const { data: assignedReports } = useQuery({
        queryKey: ["agentReports", session?.user?.id],
        queryFn: () => getReports({ assignedAgentId: session?.user?.id }),
        enabled: !!session?.user?.id,
    });

    const { data: toilets } = useQuery({
        queryKey: ["toilets"],
        queryFn: () => getToilets(),
    });

    // Mutations
    const reportMutation = useMutation({
        mutationFn: (data: { toiletId: string, issueType: string, description: string, userId: string, newToiletStatus?: string }) =>
            createReport(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["agentReports"] });
            toast.success("Signalement enregistré");
            setShowReportForm(false);
            setSelectedToilet("");
            setDescription("");
        },
        onError: () => toast.error("Erreur lors du signalement"),
    });

    const acceptMutation = useMutation({
        mutationFn: (reportId: string) => acceptReport(reportId, session!.user.id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["agentReports"] });
            toast.success("Mission acceptée !");
        },
    });

    const resolveMutation = useMutation({
        mutationFn: ({ reportId, text, suggestions }: { reportId: string, text: string, suggestions?: string }) =>
            submitResolutionReport(reportId, session!.user.id, text, suggestions),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["agentReports"] });
            toast.success("Rapport transmis à l'administrateur !");
            setReportingFor(null);
            setResolutionText("");
            setAiSuggestions(null);
        },
        onError: () => toast.error("Erreur lors de la transmission"),
    });

    const feedbackMutation = useMutation({
        mutationFn: ({ reportId, feedback }: { reportId: string, feedback: string }) =>
            saveFinalReportFeedback(reportId, feedback),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["agentReports"] });
            toast.success("Feedback sauvegardé");
        },
    });

    if (sessionPending || !session) return null;

    const handleSubmitReport = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedToilet) {
            toast.error("Veuillez sélectionner une toilette");
            return;
        }
        reportMutation.mutate({
            toiletId: selectedToilet,
            issueType,
            description,
            userId: session.user.id,
            newToiletStatus: toiletStatus
        });
    };

    const mapMarkers = toilets?.map(t => ({
        id: t.id,
        latitude: t.latitude,
        longitude: t.longitude,
        title: t.name,
        description: t.district,
        status: t.status
    })) || [];

    const userName = session.user.name || "Agent";
    const userFirstName = userName.split(' ')[0];
    const userInitial = userName.charAt(0).toUpperCase();

    const handleGetAiSuggestions = async (type: string, desc: string, context: "INITIAL" | "INTERVENTION" = "INITIAL") => {
        setIsAiLoading(true);
        try {
            const suggestions = await generateMaintenanceSuggestions(type, desc, context);
            setAiSuggestions(suggestions);
        } catch (error) {
            toast.error("Échec de connexion avec l'IA");
        } finally {
            setIsAiLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#fcfaf7] text-[#1a202c] font-sans relative">
            <div className="fixed inset-0 pointer-events-none opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/canvas-orange.png')]"></div>

            <div className="relative mx-auto max-w-7xl p-6 md:p-12 space-y-12">
                {/* Header */}
                <header className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between border-b-2 border-dashed border-[#1a202c]/10 pb-12">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-3 rounded-full bg-blue-50 px-4 py-2 border border-blue-100 shadow-sm">
                            <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse"></span>
                            <div className="flex items-center gap-2">
                                <Avatar className="h-6 w-6 border border-white">
                                    <AvatarImage src={session.user.image || ""} />
                                    <AvatarFallback className="text-[0.6rem] font-bold bg-blue-100 text-blue-700">{userInitial}</AvatarFallback>
                                </Avatar>
                                <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-blue-900/60">
                                    Mission de Terrain · Agent {userFirstName}
                                </p>
                            </div>
                        </div>
                        <h1 className="text-5xl font-black tracking-tight text-[#1a202c]">
                            Feuille de <span className="italic text-orange-950/80 underline decoration-orange-200 decoration-8 underline-offset-4">Route</span>
                        </h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setShowReportForm(!showReportForm)}
                            className="flex items-center gap-2 rounded-2xl bg-[#1a202c] px-6 py-3 text-xs font-black uppercase tracking-widest text-[#fcfaf7] shadow-xl hover:scale-105 transition-all active:scale-95"
                        >
                            <Plus className="h-4 w-4" />
                            {showReportForm ? "Fermer" : "Nouveau Signalement"}
                        </button>
                        <button
                            onClick={() => authClient.signOut({ fetchOptions: { onSuccess: () => router.push("/") } })}
                            className="p-3 rounded-2xl bg-white border-2 border-[#1a202c]/5 text-[#1a202c]/40 hover:text-red-500 hover:border-red-100 transition-all shadow-sm"
                        >
                            <LogOut className="h-5 w-5" />
                        </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Left Panel: Form or Map */}
                    <div className="lg:col-span-12 xl:col-span-8 space-y-8">
                        {showReportForm ? (
                            <div className="bg-white p-10 rounded-[3rem] border border-[#1a202c]/5 shadow-sm space-y-8">
                                <div className="space-y-2">
                                    <h2 className="text-2xl font-black">Signaler un Problème</h2>
                                    <p className="text-sm text-[#1a202c]/50 font-medium">Enregistrez une anomalie constatée lors de votre ronde.</p>
                                </div>
                                <form onSubmit={handleSubmitReport} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/30 px-2">Localisation</label>
                                            <select
                                                className="w-full bg-[#fcfaf7] border-2 border-[#1a202c]/5 rounded-2xl p-4 text-sm font-bold outline-none focus:border-orange-200 transition-colors"
                                                value={selectedToilet}
                                                onChange={(e) => setSelectedToilet(e.target.value)}
                                            >
                                                <option value="">Sélectionner une toilette...</option>
                                                {toilets?.map(t => <option key={t.id} value={t.id}>{t.name} - {t.district}</option>)}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/30 px-2">Nature du problème</label>
                                            <select
                                                className="w-full bg-[#fcfaf7] border-2 border-[#1a202c]/5 rounded-2xl p-4 text-sm font-bold outline-none focus:border-orange-200 transition-colors"
                                                value={issueType}
                                                onChange={(e) => setIssueType(e.target.value)}
                                            >
                                                <option value="DIRTY">Saleté / Hygiène</option>
                                                <option value="CLOGGED">Bouchage</option>
                                                <option value="NO_WATER">Pas d'eau</option>
                                                <option value="BROKEN">Matériel cassé</option>
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/30 px-2">État Global</label>
                                            <Select value={toiletStatus} onValueChange={setToiletStatus}>
                                                <SelectTrigger className="w-full bg-[#fcfaf7] border-2 border-[#1a202c]/5 rounded-2xl p-4 text-sm font-bold flex items-center justify-between h-auto shadow-none focus:ring-0">
                                                    <SelectValue placeholder="État actuel" />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-2xl border-2 border-[#1a202c]/5 shadow-2xl bg-white overflow-hidden">
                                                    <SelectItem value="FUNCTIONAL" className="font-bold p-4 focus:bg-orange-50 focus:text-orange-950">🌟 Fonctionnel</SelectItem>
                                                    <SelectItem value="DIRTY" className="font-bold p-4 focus:bg-orange-50 focus:text-orange-950">🧹 Besoin de nettoyage</SelectItem>
                                                    <SelectItem value="BROKEN" className="font-bold p-4 focus:bg-orange-50 focus:text-orange-950">🛠️ En panne / Cassé</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/30 px-2">Observations (Optionnel)</label>
                                        <textarea
                                            className="w-full bg-[#fcfaf7] border-2 border-[#1a202c]/5 rounded-2xl p-4 text-sm font-medium outline-none focus:border-orange-200 transition-colors min-h-[120px]"
                                            placeholder="Détails supplémentaires..."
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={reportMutation.isPending}
                                        className="w-full bg-[#1a202c] text-[#fcfaf7] py-4 rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-xl hover:bg-black transition-all active:scale-[0.98] disabled:opacity-50"
                                    >
                                        {reportMutation.isPending ? "Enregistrement..." : "Confirmer le Signalement"}
                                    </button>
                                </form>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <h2 className="text-sm font-black uppercase tracking-[0.3em] text-[#1a202c]/40 flex items-center gap-2 px-2">
                                    <MapPin className="h-4 w-4" /> Vue Tactique
                                </h2>
                                <div className="h-[500px] rounded-[3rem] border-8 border-white bg-white shadow-2xl overflow-hidden">
                                    <Map markers={mapMarkers} center={mapCenter} />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Panel: Tasks */}
                    <div className="lg:col-span-12 xl:col-span-4 space-y-8">
                        <section className="space-y-6">
                            <h2 className="text-sm font-black uppercase tracking-[0.3em] text-[#1a202c]/40 flex items-center gap-2 px-2">
                                <ClipboardList className="h-4 w-4" /> Missions Assignées
                            </h2>
                            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                                {assignedReports?.length === 0 ? (
                                    <div className="p-12 border-2 border-dashed border-[#1a202c]/5 rounded-[3rem] text-center bg-orange-50/10 space-y-4">
                                        <CheckCircle2 className="h-10 w-10 text-green-500/20 mx-auto" />
                                        <p className="text-sm font-bold opacity-30 italic">Aucune mission en cours</p>
                                    </div>
                                ) : (
                                    assignedReports?.map(report => (
                                        <div key={report.id} className="bg-white p-6 rounded-[2.5rem] border border-[#1a202c]/5 shadow-sm space-y-4 group hover:border-blue-200 transition-all">
                                            <div
                                                className="flex items-start justify-between cursor-pointer"
                                                onClick={() => setMapCenter([report.toilet.latitude, report.toilet.longitude])}
                                            >
                                                <div className="space-y-1">
                                                    <p className="text-[0.6rem] font-black tracking-widest text-[#1a202c]/30 uppercase">{report.toilet.district}</p>
                                                    <p className="font-bold text-[#1a202c]">{report.toilet.name}</p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="p-2 bg-[#fcfaf7] rounded-xl text-[#1a202c]/20 group-hover:text-blue-600 transition-colors">
                                                        <MapPin className="h-4 w-4" />
                                                    </div>
                                                    <AlertTriangle className={`h-4 w-4 ${report.issueType === 'BROKEN' ? 'text-red-500' : 'text-orange-500'}`} />
                                                </div>
                                            </div>
                                            <div className="p-4 rounded-2xl bg-orange-50/50 border border-orange-100/50">
                                                <p className="text-[0.65rem] font-bold text-[#1a202c]/60 leading-relaxed italic">
                                                    "{report.description || `Signalement de type ${report.issueType}`}"
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-3 pt-2">
                                                {report.status === "ASSIGNED" ? (
                                                    <button
                                                        onClick={() => acceptMutation.mutate(report.id)}
                                                        disabled={acceptMutation.isPending}
                                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-[0.65rem] font-black uppercase tracking-widest py-3 rounded-xl transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
                                                    >
                                                        {acceptMutation.isPending ? "Traitement..." : "Accepter la mission"}
                                                    </button>
                                                ) : report.status === "IN_PROGRESS" || report.status === "REJECTED" ? (
                                                    <div className="space-y-3 flex-1">
                                                        {report.status === "REJECTED" && report.adminFeedback && (
                                                            <div className="p-3 bg-red-50 border border-red-100 rounded-xl">
                                                                <p className="text-[0.6rem] font-black uppercase text-red-600 mb-1">Retour Admin :</p>
                                                                <p className="text-[0.65rem] font-medium text-red-900 italic">"{report.adminFeedback}"</p>
                                                            </div>
                                                        )}
                                                        <button
                                                            onClick={() => {
                                                                setReportingFor(report.id);
                                                                handleGetAiSuggestions(report.issueType, report.description || "");
                                                            }}
                                                            className="w-full bg-green-600 hover:bg-green-700 text-white text-[0.65rem] font-black uppercase tracking-widest py-3 rounded-xl transition-all shadow-lg shadow-green-200 flex items-center justify-center gap-2"
                                                        >
                                                            <CheckCircle2 className="h-3 w-3" />
                                                            Rédiger le Rapport
                                                        </button>
                                                    </div>
                                                ) : report.status === "SUBMITTED" ? (
                                                    <div className="flex-1 bg-orange-100/50 text-orange-700 text-[0.65rem] font-black uppercase tracking-widest py-3 rounded-xl flex items-center justify-center gap-2 border border-orange-200">
                                                        <span className="h-2 w-2 rounded-full bg-orange-600 animate-pulse"></span>
                                                        Attente de Validation
                                                    </div>
                                                ) : (
                                                    <div className="flex-1 space-y-3">
                                                        <div className="bg-gray-50 text-gray-400 text-[0.65rem] font-black uppercase tracking-widest py-3 rounded-xl flex items-center justify-center gap-2 border border-gray-100 italic">
                                                            <CheckCircle2 className="h-3 w-3" />
                                                            Mission Résolue
                                                        </div>
                                                        <button
                                                            onClick={async () => {
                                                                if (report.aiFinalFeedback) {
                                                                    setAiSuggestions(report.aiFinalFeedback);
                                                                    setViewingFeedbackFor(report.id);
                                                                } else {
                                                                    setViewingFeedbackFor(report.id);
                                                                    setIsAiLoading(true);
                                                                    try {
                                                                        const feedback = await generateMaintenanceSuggestions(
                                                                            report.issueType,
                                                                            report.resolutionText || "",
                                                                            "AWARENESS"
                                                                        );
                                                                        setAiSuggestions(feedback);
                                                                        feedbackMutation.mutate({ reportId: report.id, feedback });
                                                                    } catch (e) {
                                                                        toast.error("Erreur AI");
                                                                    } finally {
                                                                        setIsAiLoading(false);
                                                                    }
                                                                }
                                                            }}
                                                            className="w-full bg-orange-50 hover:bg-orange-100 text-orange-600 text-[0.6rem] font-black uppercase tracking-widest py-3 rounded-xl transition-all flex items-center justify-center gap-2 border border-orange-200/50"
                                                        >
                                                            <Sparkles className="h-3 w-3" />
                                                            Conseils d'avenir
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>
                    </div>
                </div>

                {/* Resolution Dialog / Awareness Dialog - Premium Glassmorphism */}
                {(reportingFor || viewingFeedbackFor) && (
                    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-[#1a202c]/50 backdrop-blur-md animate-in fade-in duration-500">
                        <div className="bg-[#fcfaf7] w-full max-w-2xl max-h-[90vh] rounded-[3rem] border border-white/40 shadow-[0_32px_128px_-16px_rgba(0,0,0,0.3)] flex flex-col overflow-hidden animate-in zoom-in-95 curve-elegant duration-500">
                            {/* Sticky Header */}
                            <div className="p-10 pb-6 border-b border-black/5 bg-white/50 backdrop-blur-sm shrink-0">
                                <div className="space-y-3">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-white text-[#1a202c] rounded-full border border-black/5 shadow-sm">
                                        <div className={`h-1.5 w-1.5 rounded-full animate-pulse ${viewingFeedbackFor ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                                        <span className="text-[0.6rem] font-black uppercase tracking-widest">
                                            {viewingFeedbackFor ? "Session de Débriefing" : "Rapport Final"}
                                        </span>
                                    </div>
                                    <h2 className="text-3xl font-black text-[#1a202c] tracking-tight">
                                        {viewingFeedbackFor ? "Prendre du Recul" : "Mission terminée ?"}
                                    </h2>
                                    <p className="text-xs text-[#1a202c]/40 font-medium leading-relaxed max-w-md">
                                        {viewingFeedbackFor
                                            ? "L'IA analyse votre travail pour vous proposer des pistes de sensibilisation et de sécurité."
                                            : "Documentez vos interventions pour la validation administrative et le savoir collectif."}
                                    </p>
                                </div>
                            </div>

                            {/* Scrollable Content Area Start */}
                            <div className="flex-1 overflow-y-auto custom-scrollbar p-10 pt-8 space-y-10">
                                {viewingFeedbackFor ? (
                                    <div className="p-8 bg-[#1a202c] rounded-[2.5rem] text-white space-y-8 shadow-2xl">
                                        <div className="space-y-3">
                                            <p className="text-[0.6rem] font-black uppercase tracking-[0.3em] text-white/30">Résumé Intervention</p>
                                            <p className="text-sm font-medium italic opacity-80 leading-relaxed border-l-2 border-white/10 pl-4 py-2">
                                                "{assignedReports?.find(r => r.id === viewingFeedbackFor)?.resolutionText}"
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        <div className="space-y-3">
                                            <label className="text-[0.65rem] font-black uppercase tracking-[0.2em] text-[#1a202c]/30 px-1">Détails de l'intervention</label>
                                            <textarea
                                                autoFocus
                                                className="w-full bg-[#fcfaf7]/50 border-2 border-[#1a202c]/5 rounded-[2.5rem] p-8 text-sm font-medium outline-none focus:border-green-400/30 transition-all min-h-[250px] shadow-inner"
                                                placeholder="Qu'avez-vous fait sur place ? (Nettoyage, réparation, vérification hydraulique...)"
                                                value={resolutionText}
                                                onChange={(e) => setResolutionText(e.target.value)}
                                            ></textarea>
                                        </div>
                                    </div>
                                )}

                                {/* AI Context Container */}
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between px-2">
                                        <div className="flex items-center gap-3">
                                            <div className={`h-10 w-10 rounded-2xl flex items-center justify-center text-white shadow-lg ${viewingFeedbackFor ? 'bg-blue-600 shadow-blue-200' : 'bg-orange-600 shadow-orange-200'}`}>
                                                <Sparkles className="h-5 w-5" />
                                            </div>
                                            <p className="text-[0.7rem] font-black uppercase tracking-widest text-[#1a202c]">
                                                {viewingFeedbackFor ? "Cellule Savoir" : "Expert IA Terrain"}
                                            </p>
                                        </div>
                                        {resolutionText.length > 20 && !viewingFeedbackFor && (
                                            <button
                                                onClick={() => {
                                                    const report = assignedReports?.find(r => r.id === reportingFor);
                                                    handleGetAiSuggestions(report?.issueType || "UNKNOWN", resolutionText, "INTERVENTION");
                                                }}
                                                disabled={isAiLoading}
                                                className="text-[0.6rem] font-black uppercase text-orange-600 hover:bg-orange-50 px-4 py-2 rounded-full transition-all disabled:opacity-30"
                                            >
                                                Ré-analyser
                                            </button>
                                        )}
                                    </div>

                                    <div className="bg-white/50 rounded-[2.5rem] border border-black/5 overflow-hidden">
                                        {isAiLoading ? (
                                            <div className="flex flex-col items-center justify-center py-16 space-y-6">
                                                <div className="relative">
                                                    <div className={`absolute inset-0 blur-2xl rounded-full animate-pulse transition-colors duration-1000 ${viewingFeedbackFor ? 'bg-blue-400/30' : 'bg-orange-400/30'}`}></div>
                                                    <Loader2 className={`h-10 w-10 animate-spin relative z-10 ${viewingFeedbackFor ? 'text-blue-600' : 'text-orange-600'}`} />
                                                </div>
                                                <p className="text-[0.6rem] font-black text-[#1a202c]/30 uppercase tracking-[0.3em] animate-pulse">Synthèse neuronale...</p>
                                            </div>
                                        ) : aiSuggestions ? (
                                            <div className="p-8 space-y-4">
                                                {aiSuggestions.split('\n').filter(l => l.trim()).map((line, idx) => {
                                                    const parts = line.split(':');
                                                    const hasBrand = parts.length > 1;
                                                    const content = hasBrand ? parts.slice(1).join(':').trim() : line.replace(/^\d+\.\s*/, '').trim();
                                                    const category = hasBrand ? parts[0].replace(/^\d+\.\s*/, '').trim() : null;

                                                    return (
                                                        <div key={idx} className="group p-6 bg-white border border-black/5 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300">
                                                            <div className="flex gap-5 items-start">
                                                                <div className={`mt-1 h-1.5 w-1.5 rounded-full shrink-0 ${viewingFeedbackFor ? 'bg-blue-500' : 'bg-orange-500'}`}></div>
                                                                <div className="space-y-1">
                                                                    {category && (
                                                                        <p className={`text-[0.55rem] font-black uppercase tracking-widest ${viewingFeedbackFor ? 'text-blue-600' : 'text-orange-600'}`}>
                                                                            {category}
                                                                        </p>
                                                                    )}
                                                                    <p className="text-[0.8rem] leading-relaxed text-[#1a202c] font-bold">
                                                                        {content}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                <div className={`mt-6 pt-6 border-t border-black/5`}>
                                                    <p className={`text-[0.55rem] font-bold leading-tight ${viewingFeedbackFor ? 'text-blue-900/30' : 'text-orange-950/30'}`}>
                                                        {viewingFeedbackFor
                                                            ? "Le savoir de terrain partagé renforce la résilience de toute l'équipe."
                                                            : "L'IA analyse la précision de vos gestes pour optimiser vos futures interventions."}
                                                    </p>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="py-16 text-center space-y-4 opacity-20">
                                                <Sparkles className="h-8 w-8 mx-auto" />
                                                <p className="text-[0.65rem] font-black uppercase tracking-widest">En attente de rédaction</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Sticky Footer */}
                            <div className="p-10 border-t border-black/5 bg-white/50 backdrop-blur-sm shrink-0">
                                <div className="flex items-center gap-6">
                                    {viewingFeedbackFor ? (
                                        <button
                                            onClick={() => { setViewingFeedbackFor(null); setAiSuggestions(null); }}
                                            className="w-full py-5 rounded-[2rem] bg-[#1a202c] hover:bg-black text-white text-[0.65rem] font-black uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-2"
                                        >
                                            Fermer le Débriefing
                                        </button>
                                    ) : (
                                        <>
                                            <button
                                                onClick={() => { setReportingFor(null); setResolutionText(""); setAiSuggestions(null); }}
                                                className="px-8 py-5 rounded-[2rem] text-[0.65rem] font-black uppercase tracking-[0.2em] text-[#1a202c]/40 hover:text-red-500 transition-all font-bold"
                                            >
                                                Abandonner
                                            </button>
                                            <button
                                                onClick={() => resolveMutation.mutate({
                                                    reportId: reportingFor!,
                                                    text: resolutionText,
                                                    suggestions: aiSuggestions || undefined
                                                })}
                                                disabled={!resolutionText || resolveMutation.isPending}
                                                className="flex-1 bg-[#1a202c] hover:bg-black text-white text-[0.65rem] font-black uppercase tracking-[0.2em] py-5 rounded-[2rem] shadow-2xl shadow-black/20 transition-all active:scale-[0.98] disabled:opacity-20 flex items-center justify-center gap-2"
                                            >
                                                {resolveMutation.isPending ? "Transmission..." : "Soumettre le Rapport"}
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(26, 32, 44, 0.05); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(26, 32, 44, 0.1); }
                .curve-elegant { transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1); }
            `}</style>
        </main>
    );
}
