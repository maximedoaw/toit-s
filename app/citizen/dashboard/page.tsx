"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getReports,
    getToilets,
    createReport,
    createToilet,
    deleteReport
} from "@/actions/toilet.actions";
import Map from "@/components/Map";
import { toast } from "sonner";
import {
    ClipboardList,
    MapPin,
    Plus,
    LogOut,
    Leaf,
    Droplets,
    Calendar,
    History,
    Map as MapIcon,
    LocateFixed,
    Trash2,
    Crosshair,
    ChevronRight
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
import { Input } from "@/components/ui/input";

export default function CitizenDashboard() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { data: session, isPending: sessionPending } = authClient.useSession();
    const [showReportForm, setShowReportForm] = useState(false);
    const [showNewToiletForm, setShowNewToiletForm] = useState(false);
    const [mapCenter, setMapCenter] = useState<[number, number] | undefined>(undefined);

    // Form state
    const [selectedToilet, setSelectedToilet] = useState("");
    const [issueType, setIssueType] = useState("DIRTY");
    const [description, setDescription] = useState("");
    const [newToiletLocation, setNewToiletLocation] = useState<{ lat: number, lng: number } | null>(null);
    const [toiletName, setToiletName] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [toiletStatus, setToiletStatus] = useState("FUNCTIONAL");

    useEffect(() => {
        // @ts-ignore
        if (!sessionPending && (!session || session.user.role !== "CITIZEN")) {
            router.push("/");
        }
    }, [session, sessionPending, router]);

    // Queries
    const { data: userReports } = useQuery({
        queryKey: ["citizenReports", session?.user?.id],
        queryFn: () => getReports({ userId: session?.user?.id }),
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
            queryClient.invalidateQueries({ queryKey: ["citizenReports"] });
            toast.success("Votre signalement a été transmis aux agents");
            setShowReportForm(false);
            setSelectedToilet("");
            setDescription("");
        },
        onError: () => toast.error("Erreur lors de l'envoi du signalement"),
    });

    const deleteMutation = useMutation({
        mutationFn: (reportId: string) => deleteReport(reportId, session!.user.id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["citizenReports"] });
            toast.success("Signalement supprimé");
        },
        onError: () => toast.error("Impossible de supprimer ce signalement"),
    });

    const newToiletMutation = useMutation({
        mutationFn: async (data: { name: string, lat: number, lng: number, userId: string, description: string }) => {
            const toilet = await createToilet({
                name: data.name,
                latitude: data.lat,
                longitude: data.lng,
                district: "Zone signalée",
                status: toiletStatus
            });
            return await createReport({
                toiletId: toilet.id,
                userId: data.userId,
                issueType: "UNVERIFIED",
                description: data.description || "Nouvelle toilette signalée sur la carte"
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["citizenReports"] });
            queryClient.invalidateQueries({ queryKey: ["toilets"] });
            toast.success("Emplacement signalé avec succès ! Un agent ira vérifier.");
            setShowNewToiletForm(false);
            setNewToiletLocation(null);
            setToiletName("");
            setDescription("");
        },
        onError: () => toast.error("Erreur lors du signalement"),
    });

    const filteredToilets = useMemo(() => {
        if (!searchTerm) return [];
        return toilets?.filter(t =>
            t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.district.toLowerCase().includes(searchTerm.toLowerCase())
        ).slice(0, 5) || [];
    }, [toilets, searchTerm]);

    const mapMarkers = useMemo(() => toilets?.map(t => ({
        id: t.id,
        latitude: t.latitude,
        longitude: t.longitude,
        title: t.name,
        description: t.district,
        status: t.status
    })) || [], [toilets]);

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
            userId: session!.user.id,
            newToiletStatus: toiletStatus
        });
    };

    const handleNewToiletSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newToiletLocation || !toiletName) {
            toast.error("Veuillez remplir les informations");
            return;
        }
        newToiletMutation.mutate({
            name: toiletName,
            lat: newToiletLocation.lat,
            lng: newToiletLocation.lng,
            userId: session!.user.id,
            description
        });
    };

    const onMapDoubleClick = (lat: number, lng: number) => {
        setNewToiletLocation({ lat, lng });
        setShowNewToiletForm(true);
        setShowReportForm(false);
    };

    const handleUseCurrentLocation = () => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition((position) => {
                const { latitude, longitude } = position.coords;
                setNewToiletLocation({ lat: latitude, lng: longitude });
                setMapCenter([latitude, longitude]);
                toast.success("Position GPS récupérée avec succès");
            }, () => {
                toast.error("Impossible de récupérer votre position. Vérifiez vos permissions.");
            });
        }
    };

    if (sessionPending || !session) return null;

    const userName = session.user.name || "Citoyen";
    const userInitial = userName.charAt(0).toUpperCase();

    const canDelete = (createdAt: Date) => {
        const now = new Date();
        const created = new Date(createdAt);
        const diffInHours = (now.getTime() - created.getTime()) / (1000 * 60 * 60);
        return diffInHours < 24;
    };

    return (
        <main className="min-h-screen bg-[#fcfaf7] text-[#1a202c] font-sans relative">
            <div className="fixed inset-0 pointer-events-none opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/canvas-orange.png')]"></div>

            <div className="relative mx-auto max-w-7xl p-6 md:p-12 space-y-12">
                {/* Header */}
                <header className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between border-b-2 border-dashed border-[#1a202c]/10 pb-12">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-3 rounded-full bg-green-50 px-4 py-2 border border-green-100 shadow-sm">
                            <span className="h-2 w-2 rounded-full bg-green-600 animate-pulse"></span>
                            <div className="flex items-center gap-2">
                                <Avatar className="h-6 w-6 border border-white">
                                    <AvatarImage src={session.user.image || ""} />
                                    <AvatarFallback className="text-[0.6rem] font-bold bg-green-100 text-green-700">{userInitial}</AvatarFallback>
                                </Avatar>
                                <p className="text-[0.7rem] font-bold uppercase tracking-[0.3em] text-green-900/60">
                                    Carnet Citoyen · {userName}
                                </p>
                            </div>
                        </div>
                        <h1 className="text-5xl font-black tracking-tight text-[#1a202c]">
                            Mes <span className="italic text-orange-950/80 underline decoration-orange-200 decoration-8 underline-offset-4">Contributions</span>
                        </h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => { setShowReportForm(!showReportForm); setShowNewToiletForm(false); }}
                            className="flex items-center gap-2 rounded-2xl bg-[#1a202c] px-6 py-3 text-xs font-black uppercase tracking-widest text-[#fcfaf7] shadow-xl hover:scale-105 transition-all active:scale-95"
                        >
                            <Plus className="h-4 w-4" />
                            {showReportForm ? "Fermer" : "Nouveau Signalement"}
                        </button>
                        <button
                            onClick={() => authClient.signOut({ fetchOptions: { onSuccess: () => router.push("/") } })}
                            className="p-3 rounded-2xl bg-white border-2 border-[#1a202c]/5 text-[#1a202c]/40 hover:text-[#1a202c] transition-all shadow-sm"
                        >
                            <LogOut className="h-5 w-5" />
                        </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Left: History & Form */}
                    <div className="lg:col-span-12 xl:col-span-7 space-y-10">
                        {showNewToiletForm ? (
                            <div className="bg-white p-10 rounded-[3rem] border-4 border-orange-200 shadow-xl space-y-8 animate-in fade-in zoom-in duration-300">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                                            <LocateFixed className="h-6 w-6 text-orange-600" />
                                        </div>
                                        <h2 className="text-2xl font-black italic">Nouvel emplacement !</h2>
                                    </div>
                                    <p className="text-sm text-[#1a202c]/50 font-medium">Vous signalez une nouvelle zone à vérifier.</p>
                                </div>
                                <form onSubmit={handleNewToiletSubmit} className="space-y-6">
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex-1 bg-orange-600/10 p-4 rounded-2xl border-2 border-orange-600/20 flex items-center gap-4">
                                                <div className="h-10 w-10 rounded-full bg-orange-600 flex items-center justify-center text-white font-bold">GPS</div>
                                                <div className="space-y-0.5">
                                                    <p className="text-[0.6rem] font-black uppercase text-orange-950/40">Coordonnées Capturées</p>
                                                    <p className="text-xs font-mono font-bold text-orange-950">
                                                        {newToiletLocation?.lat.toFixed(6)}, {newToiletLocation?.lng.toFixed(6)}
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleUseCurrentLocation}
                                                className="h-14 w-14 rounded-2xl bg-orange-600 flex items-center justify-center text-white shadow-xl hover:scale-105 active:scale-95 transition-all outline-none"
                                                title="Utiliser ma position GPS exacte"
                                            >
                                                <Crosshair className="h-6 w-6" />
                                            </button>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/30 px-2">État Global</label>
                                            <Select value={toiletStatus} onValueChange={setToiletStatus}>
                                                <SelectTrigger className="w-full bg-[#fcfaf7] border-2 border-[#1a202c]/5 rounded-2xl p-6 text-sm font-bold flex items-center justify-between h-auto shadow-none focus:ring-0">
                                                    <SelectValue placeholder="État des toilettes" />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-2xl border-2 border-[#1a202c]/5 shadow-2xl bg-white overflow-hidden">
                                                    <SelectItem value="FUNCTIONAL" className="font-bold p-4 focus:bg-orange-50 focus:text-orange-950">🌟 Fonctionnel</SelectItem>
                                                    <SelectItem value="DIRTY" className="font-bold p-4 focus:bg-orange-50 focus:text-orange-950">🧹 Besoin de nettoyage</SelectItem>
                                                    <SelectItem value="BROKEN" className="font-bold p-4 focus:bg-orange-50 focus:text-orange-950">🛠️ En panne / Cassé</SelectItem>
                                                    <SelectItem value="UNVERIFIED" className="font-bold p-4 focus:bg-orange-50 focus:text-orange-950">❓ À vérifier</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/30 px-2">Nom de l'emplacement</label>
                                            <input
                                                type="text"
                                                autoFocus
                                                className="w-full bg-[#fcfaf7] border-2 border-[#1a202c]/5 rounded-2xl p-4 text-sm font-bold outline-none focus:border-orange-200 transition-colors"
                                                placeholder="Ex: Marché de Mokolo, Zone Sud..."
                                                value={toiletName}
                                                onChange={(e) => setToiletName(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/30 px-2">Informations complémentaires</label>
                                            <textarea
                                                className="w-full bg-[#fcfaf7] border-2 border-[#1a202c]/5 rounded-2xl p-4 text-sm font-medium outline-none focus:border-orange-200 transition-colors min-h-[100px]"
                                                placeholder="Décrivez l'état ou l'accès..."
                                                value={description}
                                                onChange={(e) => setDescription(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            type="button"
                                            onClick={() => { setShowNewToiletForm(false); setNewToiletLocation(null); }}
                                            className="px-6 py-5 rounded-2xl text-[0.65rem] font-black uppercase tracking-[0.3em] border-2 border-[#1a202c]/5 hover:bg-red-50 hover:text-red-600 transition-all font-bold"
                                        >
                                            Annuler
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={newToiletMutation.isPending}
                                            className="flex-1 bg-orange-600 text-white py-5 rounded-2xl text-[0.65rem] font-black uppercase tracking-[0.3em] shadow-xl hover:bg-orange-700 transition-all active:scale-[0.98] disabled:opacity-50"
                                        >
                                            {newToiletMutation.isPending ? "Transmission..." : "Confirmer le Signalement"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        ) : showReportForm ? (
                            <div className="bg-white p-10 rounded-[3rem] border border-[#1a202c]/5 shadow-sm space-y-8">
                                <div className="space-y-2">
                                    <h2 className="text-2xl font-black">Aider la communauté</h2>
                                    <p className="text-sm text-[#1a202c]/50 font-medium italic">Signalez toute anomalie pour une intervention rapide.</p>
                                </div>
                                <form onSubmit={handleSubmitReport} className="space-y-6">
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between px-2">
                                                <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/30">Localisation</label>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowReportForm(false);
                                                        toast.info("Double-cliquez sur la carte pour choisir un nouvel emplacement");
                                                    }}
                                                    className="text-[0.55rem] font-black uppercase text-orange-600 hover:underline"
                                                >
                                                    Nouvel endroit ?
                                                </button>
                                            </div>
                                            <div className="relative">
                                                <Input
                                                    placeholder="Dans quel zone se situe les toilettes ?"
                                                    value={searchTerm}
                                                    onChange={(e) => {
                                                        setSearchTerm(e.target.value);
                                                        setShowSuggestions(true);
                                                    }}
                                                    onFocus={() => setShowSuggestions(true)}
                                                    className="w-full bg-[#fcfaf7] border-2 border-[#1a202c]/5 rounded-2xl p-6 text-sm font-bold outline-none focus:border-orange-200 transition-colors h-auto pr-12"
                                                />
                                                {showSuggestions && searchTerm && (
                                                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border-2 border-[#1a202c]/5 shadow-2xl z-50 overflow-hidden divide-y divide-[#1a202c]/5 animate-in fade-in slide-in-from-top-2 duration-200">
                                                        {filteredToilets.length === 0 ? (
                                                            <div className="p-4 text-center text-xs font-bold text-[#1a202c]/30 italic">
                                                                Aucun résultat trouvé
                                                            </div>
                                                        ) : (
                                                            filteredToilets.map(t => (
                                                                <button
                                                                    key={t.id}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setSelectedToilet(t.id);
                                                                        setSearchTerm(t.name);
                                                                        setShowSuggestions(false);
                                                                        setMapCenter([t.latitude, t.longitude]);
                                                                    }}
                                                                    className="w-full p-4 hover:bg-orange-50 text-left transition-colors flex items-center justify-between group"
                                                                >
                                                                    <div>
                                                                        <p className="text-[0.6rem] font-black text-[#1a202c]/30 uppercase tracking-widest leading-none mb-1">{t.district}</p>
                                                                        <p className="text-sm font-bold text-[#1a202c]">{t.name}</p>
                                                                    </div>
                                                                    <div className="h-8 w-8 rounded-xl bg-[#fcfaf7] flex items-center justify-center text-[#1a202c]/20 group-hover:text-orange-600 transition-colors">
                                                                        <ChevronRight className="h-4 w-4" />
                                                                    </div>
                                                                </button>
                                                            ))
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/30 px-2">État constaté</label>
                                            <Select value={toiletStatus} onValueChange={setToiletStatus}>
                                                <SelectTrigger className="w-full bg-[#fcfaf7] border-2 border-[#1a202c]/5 rounded-2xl p-6 text-sm font-bold flex items-center justify-between h-auto shadow-none focus:ring-0">
                                                    <SelectValue placeholder="État actuel" />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-2xl border-2 border-[#1a202c]/5 shadow-2xl bg-white overflow-hidden">
                                                    <SelectItem value="FUNCTIONAL" className="font-bold p-4 focus:bg-orange-50 focus:text-orange-950">🌟 Fonctionnel</SelectItem>
                                                    <SelectItem value="DIRTY" className="font-bold p-4 focus:bg-orange-50 focus:text-orange-950">🧹 Sale / Mal entretenu</SelectItem>
                                                    <SelectItem value="BROKEN" className="font-bold p-4 focus:bg-orange-50 focus:text-orange-950">🛠️ Hors service</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/30 px-2">Anomalie spécifique</label>
                                            <div className="grid grid-cols-2 gap-3">
                                                {[
                                                    { id: "DIRTY", label: "Propreté", emoji: "🧹" },
                                                    { id: "CLOGGED", label: "Bouchage", emoji: "🚧" },
                                                    { id: "NO_WATER", label: "Eau", emoji: "💧" },
                                                    { id: "BROKEN", label: "Panne", emoji: "🛠️" }
                                                ].map(type => (
                                                    <button
                                                        key={type.id}
                                                        type="button"
                                                        onClick={() => setIssueType(type.id)}
                                                        className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-center gap-3 text-xs font-bold ${issueType === type.id ? 'border-[#1a202c] bg-orange-50' : 'border-[#1a202c]/5 bg-white'}`}
                                                    >
                                                        <span>{type.emoji}</span>
                                                        {type.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/30 px-2">Détails (Optionnel)</label>
                                            <textarea
                                                className="w-full bg-[#fcfaf7] border-2 border-[#1a202c]/5 rounded-2xl p-4 text-sm font-medium outline-none focus:border-orange-200 transition-colors min-h-[100px]"
                                                placeholder="Partagez plus d&apos;informations..."
                                                value={description}
                                                onChange={(e) => setDescription(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={reportMutation.isPending}
                                        className="w-full bg-[#1a202c] text-[#fcfaf7] py-5 rounded-2xl text-[0.65rem] font-black uppercase tracking-[0.3em] shadow-xl hover:bg-black transition-all active:scale-[0.98] disabled:opacity-50"
                                    >
                                        {reportMutation.isPending ? "Transmission..." : "Envoyer le Signalement"}
                                    </button>
                                </form>
                            </div>
                        ) : (
                            <div className="space-y-10">
                                <section className="space-y-6">
                                    <h2 className="text-sm font-black uppercase tracking-[0.3em] text-[#1a202c]/40 flex items-center gap-2 px-2">
                                        <History className="h-4 w-4" /> Journal d&apos;Activités
                                    </h2>
                                    <div className="grid grid-cols-1 gap-6">
                                        {userReports?.length === 0 ? (
                                            <div className="p-16 border-2 border-dashed border-[#1a202c]/10 rounded-[3rem] text-center bg-orange-50/10 space-y-4">
                                                <History className="h-10 w-10 text-[#1a202c]/10 mx-auto" />
                                                <p className="text-sm font-bold opacity-30 italic">Votre historique est vide</p>
                                            </div>
                                        ) : (
                                            userReports?.map(report => (
                                                <div
                                                    key={report.id}
                                                    className="bg-white p-8 rounded-[2.5rem] border border-[#1a202c]/5 shadow-sm space-y-4 group hover:shadow-md transition-all relative overflow-hidden"
                                                >
                                                    <div
                                                        className="flex items-start justify-between cursor-pointer"
                                                        onClick={() => setMapCenter([report.toilet.latitude, report.toilet.longitude])}
                                                    >
                                                        <div className="flex gap-4 items-center">
                                                            <div className="h-12 w-12 rounded-2xl bg-orange-50 flex items-center justify-center text-xl">
                                                                {report.issueType === 'DIRTY' ? '🧹' :
                                                                    report.issueType === 'NO_WATER' ? '💧' :
                                                                        report.issueType === 'UNVERIFIED' ? '📍' : '🛠️'}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-[#1a202c]">{report.toilet.name}</p>
                                                                <p className="text-[0.6rem] font-black uppercase tracking-widest text-[#1a202c]/30">Le {new Date(report.createdAt).toLocaleDateString()}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <span className={`text-[0.55rem] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-full ${report.status === 'RESOLVED' ? 'bg-green-50 text-green-600' :
                                                                report.status === 'IN_PROGRESS' ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-600'
                                                                }`}>
                                                                {report.status}
                                                            </span>
                                                            <div className="p-2 bg-[#fcfaf7] rounded-xl text-[#1a202c]/20 group-hover:text-orange-600 transition-colors">
                                                                <Crosshair className="h-4 w-4" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-end justify-between gap-4">
                                                        <p className="text-xs font-bold text-[#1a202c]/60 leading-relaxed italic line-clamp-2 flex-1">
                                                            "{report.description || `Signalement pour ${report.issueType}`}"
                                                        </p>
                                                        {canDelete(report.createdAt) && (
                                                            <button
                                                                onClick={() => {
                                                                    if (confirm("Voulez-vous supprimer ce signalement ?")) {
                                                                        deleteMutation.mutate(report.id);
                                                                    }
                                                                }}
                                                                disabled={deleteMutation.isPending}
                                                                className="p-3 bg-red-50 text-red-600 rounded-2xl hover:bg-red-600 hover:text-white transition-all active:scale-90"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </section>
                            </div>
                        )}
                    </div>

                    {/* Right: Map & Impact */}
                    <div className="lg:col-span-12 xl:col-span-5 space-y-10">
                        <section className="space-y-6">
                            <div className="flex items-center justify-between px-2">
                                <h2 className="text-sm font-black uppercase tracking-[0.3em] text-[#1a202c]/40 flex items-center gap-2">
                                    <MapPin className="h-4 w-4" /> Carte Commune
                                </h2>
                                <p className="text-[0.55rem] font-black uppercase text-orange-600 flex items-center gap-1 animate-pulse">
                                    <LocateFixed className="h-3 w-3" /> Double-cliquez pour signaler
                                </p>
                            </div>
                            <div className="h-[450px] rounded-[3rem] border-8 border-white bg-white shadow-2xl overflow-hidden relative group cursor-crosshair">
                                <Map
                                    markers={mapMarkers}
                                    onMapDoubleClick={onMapDoubleClick}
                                    center={mapCenter}
                                    previewMarker={newToiletLocation ? [newToiletLocation.lat, newToiletLocation.lng] : null}
                                />
                                <div className="absolute top-16 left-4 z-[1000] pointer-events-none">
                                    <div className="bg-black/80 text-white px-3 py-1.5 rounded-full text-[0.55rem] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2">
                                        <MapIcon className="h-3 w-3" /> Zone de contribution interactive
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-6">
                            <h2 className="text-sm font-black uppercase tracking-[0.3em] text-[#1a202c]/40 flex items-center gap-2 px-2">
                                <Leaf className="h-4 w-4" /> Notre Impact
                            </h2>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-6 rounded-[2rem] bg-orange-50 border border-orange-100 space-y-2">
                                    <Droplets className="h-5 w-5 text-blue-500" />
                                    <p className="text-2xl font-black text-orange-950">2.4k</p>
                                    <p className="text-[0.55rem] font-black uppercase tracking-widest opacity-40">Litres sauvés</p>
                                </div>
                                <div className="p-6 rounded-[2rem] bg-green-50 border border-green-100 space-y-2">
                                    <Calendar className="h-5 w-5 text-green-600" />
                                    <p className="text-2xl font-black text-green-950">12j</p>
                                    <p className="text-[0.55rem] font-black uppercase tracking-widest opacity-40">Délai moyen</p>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </main>
    );
}
