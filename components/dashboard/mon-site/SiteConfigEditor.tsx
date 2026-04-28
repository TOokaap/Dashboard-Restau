"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
    Laptop,
    Layout,
    Link2,
    Palette,
    Plus,
    Settings2,
    Smartphone,
    X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import {
    activateSiteConfig,
    createSiteConfig,
    getAllSiteConfigs,
    updateSiteConfig,
} from "@/actions/siteConfig";
import type { ISiteConfig, ContentSchema } from "@/models/siteConfig.schema";
import { uploadToSupabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { SaveDialog } from "./SaveDialog";
import { DeleteConfigButton } from "./DeleteConfigButton";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { deleteFromSupabase } from "@/lib/supabaseAdmin";

// ─── Hydratation content depuis defaultValue ──────────────────────────────────

function hydrateContent(data: any): any {
    const schema = data?.contentSchema as ContentSchema | undefined;
    if (!schema?.sections) return data;

    const content: Record<string, Record<string, string>> = {};
    for (const [sectionKey, section] of Object.entries(schema.sections)) {
        content[sectionKey] = {};
        for (const [fieldKey, field] of Object.entries(section.fields)) {
            content[sectionKey][fieldKey] =
                data?.content?.[sectionKey]?.[fieldKey] ??
                field.defaultValue ??
                "";
        }
    }
    return { ...data, content };
}

// ─── Constantes polices ───────────────────────────────────────────────────────

const FONT_PAIRS = [
    {
        id: "elegant",
        name: "Élégant",
        title: "Playfair Display",
        body: "Inter",
    },
    { id: "modern", name: "Moderne", title: "Montserrat", body: "Lato" },
    {
        id: "classic",
        name: "Classique",
        title: "Merriweather",
        body: "Open Sans",
    },
    { id: "minimal", name: "Minimal", title: "Inter", body: "Inter" },
];
const TITLE_FONTS = [
    "Playfair Display",
    "Montserrat",
    "Merriweather",
    "Lora",
    "Raleway",
    "Inter",
];
const BODY_FONTS = ["Inter", "Lato", "Open Sans", "Roboto", "Source Sans 3"];

// ─── ColorGroup ───────────────────────────────────────────────────────────────

function ColorGroup({
    label,
    path,
    background,
    foreground,
    onChange,
}: {
    label: string;
    path: string;
    background: string;
    foreground: string;
    onChange: (path: string, value: string) => void;
}) {
    return (
        <div className="p-3 border rounded-lg space-y-3 bg-muted/10">
            <Label className="text-xs uppercase font-bold text-muted-foreground">
                {label}
            </Label>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                    <span className="text-[10px] text-muted-foreground">
                        Fond
                    </span>
                    <div className="flex gap-2">
                        <Input
                            type="color"
                            value={background}
                            onChange={(e) =>
                                onChange(`${path}.background`, e.target.value)
                            }
                            className="w-8 h-8 p-0 border-none bg-transparent shrink-0"
                        />
                        <Input
                            value={background}
                            onChange={(e) =>
                                onChange(`${path}.background`, e.target.value)
                            }
                            className="h-8 text-xs font-mono"
                        />
                    </div>
                </div>
                <div className="space-y-1">
                    <span className="text-[10px] text-muted-foreground">
                        Texte
                    </span>
                    <div className="flex gap-2">
                        <Input
                            type="color"
                            value={foreground}
                            onChange={(e) =>
                                onChange(`${path}.foreground`, e.target.value)
                            }
                            className="w-8 h-8 p-0 border-none bg-transparent shrink-0"
                        />
                        <Input
                            value={foreground}
                            onChange={(e) =>
                                onChange(`${path}.foreground`, e.target.value)
                            }
                            className="h-8 text-xs font-mono"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── ImageField ───────────────────────────────────────────────────────────────

function ImageField({
    label,
    value,
    onFileSelect,
}: {
    label: string;
    value: string; // URL Supabase réelle — jamais de blob ici
    onFileSelect: (file: File) => void;
}) {
    const [dragActive, setDragActive] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const objectUrlRef = useRef<string | null>(null);

    const processFile = (file: File) => {
        if (!file.type.startsWith("image/")) {
            toast.error("Veuillez sélectionner une image.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image trop lourde (max 5 Mo).");
            return;
        }
        if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
        const blobUrl = URL.createObjectURL(file);
        objectUrlRef.current = blobUrl;
        setPreviewUrl(blobUrl);
        setImageFile(file);
        onFileSelect(file); // ne remonte que le File, pas le blobUrl
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(e.type === "dragenter" || e.type === "dragover");
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        const file = e.dataTransfer?.files?.[0];
        if (file) processFile(file);
    };

    // Affiche : preview locale si fichier en attente, sinon URL Supabase
    const displayUrl = previewUrl ?? value ?? null;

    return (
        <div className="flex flex-col gap-2">
            <Label>{label}</Label>
            <div
                className={cn(
                    "relative border-2 border-dashed rounded-lg p-3 text-center cursor-pointer transition-colors",
                    dragActive
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                )}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                {displayUrl ? (
                    <img
                        src={displayUrl}
                        alt="preview"
                        className="h-24 w-full object-cover rounded-md"
                    />
                ) : (
                    <p className="text-sm text-muted-foreground py-4">
                        Glissez une image ou cliquez
                    </p>
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) processFile(file);
                        e.target.value = "";
                    }}
                />
            </div>
            {imageFile && (
                <p className="text-[10px] text-amber-600">
                    Image en attente — sera visible après l'enregistrement
                </p>
            )}
        </div>
    );
}

// ─── UrlField ─────────────────────────────────────────────────────────────────

function UrlField({
    label,
    value,
    redirects,
    onChange,
}: {
    label: string;
    value: string;
    redirects: { label: string; href: string }[];
    onChange: (value: string) => void;
}) {
    const knownHrefs = redirects.map((l) => l.href);
    const [isCustom, setIsCustom] = useState(
        value !== "" && !knownHrefs.includes(value)
    );

    return (
        <div className="space-y-1.5">
            <Label>{label}</Label>
            <Select
                value={isCustom ? "__custom__" : value}
                onValueChange={(v) => {
                    if (v === "__custom__") {
                        setIsCustom(true);
                        onChange("");
                    } else {
                        setIsCustom(false);
                        onChange(v);
                    }
                }}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Choisir une page..." />
                </SelectTrigger>
                <SelectContent>
                    {redirects.map((link) => (
                        <SelectItem key={link.href} value={link.href}>
                            {link.label}
                            <span className="ml-1 text-muted-foreground text-xs">
                                {link.href}
                            </span>
                        </SelectItem>
                    ))}
                    <SelectItem value="__custom__">
                        Lien personnalisé…
                    </SelectItem>
                </SelectContent>
            </Select>
            {isCustom && (
                <Input
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="#section ou /page"
                    className="mt-1"
                />
            )}
        </div>
    );
}

// ─── Composant principal ──────────────────────────────────────────────────────

export function SiteConfigEditor({
    config,
    allConfigs,
    siteUrl,
}: {
    config: ISiteConfig | null;
    allConfigs: ISiteConfig[];
    siteUrl: string | null;
}) {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const activeVersion =
        allConfigs.find((c) => c.isActive) ?? allConfigs[0] ?? null;

    const effectiveConfig = config ?? activeVersion ?? null;

    const defaultOpenSections = (() => {
        const cs = (effectiveConfig as any)?.contentSchema as
            | ContentSchema
            | undefined;
        return cs?.sections
            ? [Object.keys(cs.sections)[0] ?? "theme"]
            : ["theme"];
    })();

    const [siteData, setSiteData] = useState<any>(
        hydrateContent(effectiveConfig ?? {})
    );
    const [history, setHistory] = useState<ISiteConfig[]>(allConfigs);
    const [selectedVersionId, setSelectedVersionId] = useState<string>(
        (activeVersion as any)?._id?.toString() ?? ""
    );
    const [iframeKey, setIframeKey] = useState(0);
    const [iframeReady, setIframeReady] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [pendingFiles, setPendingFiles] = useState<
        Record<string, { file: File; oldUrl: string }>
    >({});
    const [previewMode, setPreviewMode] = useState<"desktop" | "phone">(
        "desktop"
    );
    const [openSections, setOpenSections] =
        useState<string[]>(defaultOpenSections);
    const [scale, setScale] = useState(0);

    const previewWidth = previewMode === "desktop" ? 1440 : 402;
    const previewHeight = previewMode === "desktop" ? 810 : 874;

    // Scale de la preview
    useLayoutEffect(() => {
        const updateScale = () => {
            if (!containerRef.current) return;
            const w = containerRef.current.offsetWidth - 18;
            const h = containerRef.current.offsetHeight - 18;
            setScale(Math.min(w / previewWidth, h / previewHeight, 1));
        };
        updateScale();
        window.addEventListener("resize", updateScale);
        return () => window.removeEventListener("resize", updateScale);
    }, [previewWidth, previewHeight]);

    // postMessage vers l'iframe à chaque changement
    useEffect(() => {
        if (iframeRef.current?.contentWindow) {
            iframeRef.current.contentWindow.postMessage(
                { type: "PREVIEW_DATA", data: siteData },
                "*"
            );
        }
    }, [siteData]);

    // Ré-initialisation si selectedVersionId est vide (ex: back navigation)
    useEffect(() => {
        if (selectedVersionId !== "" || allConfigs.length === 0) return;
        const active = allConfigs.find((c) => c.isActive) ?? allConfigs[0];
        if (!active) return;
        const id = (active as any)._id?.toString() ?? "";
        setSelectedVersionId(id);
        setSiteData(hydrateContent(active));
    }, [allConfigs]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!effectiveConfig) {
        return (
            <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                Aucune configuration trouvée. Lancez le seed pour en créer une.
            </div>
        );
    }

    // ── Mutation profonde via dot-path ──
    const updateData = (path: string, value: string) => {
        setSiteData((prev: any) => {
            const next = JSON.parse(JSON.stringify(prev));
            const keys = path.split(".");
            let cur = next;
            for (let i = 0; i < keys.length - 1; i++) {
                if (cur[keys[i]] === undefined || cur[keys[i]] === null) {
                    cur[keys[i]] = {};
                }
                cur = cur[keys[i]];
            }
            cur[keys[keys.length - 1]] = value;
            return next;
        });
    };

    // ── Charger une version ──
    const handleLoadVersion = (id: string) => {
        setSelectedVersionId(id);
        setPendingFiles({});
        const v = history.find((c) => (c as any)._id?.toString() === id);
        if (v) setSiteData(hydrateContent(v));
    };

    // ── Rendre publique ──
    const handleActivate = async () => {
        if (!selectedVersionId) return;
        setIsSaving(true);
        const result = await activateSiteConfig(selectedVersionId);
        if (result.success) {
            toast.success("Version activée !");
            const updated = await getAllSiteConfigs();
            setHistory(updated);
        } else {
            toast.error("Erreur lors de l'activation.");
        }
        setIsSaving(false);
    };

    // ── Sauvegarder ──
    const handleSave = async (
        name: string,
        mode: "update" | "create",
        targetId?: string
    ) => {
        setIsSaving(true);

        // Upload des fichiers en attente + suppression des anciennes URLs
        let finalData = JSON.parse(JSON.stringify(siteData));
        for (const [path, { file, oldUrl }] of Object.entries(pendingFiles)) {
            try {
                const newUrl = await uploadToSupabase(file, "site-config");
                const keys = path.split(".");
                let cur = finalData;
                for (let i = 0; i < keys.length - 1; i++)
                    cur = cur[keys[i]] ??= {};
                cur[keys[keys.length - 1]] = newUrl;
                if (oldUrl)
                    deleteFromSupabase(oldUrl, "site-config").catch(() => {});
            } catch {
                toast.error("Erreur lors de l'upload d'une image.");
                setIsSaving(false);
                return;
            }
        }
        setPendingFiles({});

        const dataToSave = { ...finalData, versionName: name };

        let result;
        if (mode === "create") {
            result = await createSiteConfig({
                ...dataToSave,
                isActive: true,
            } as ISiteConfig);
        } else {
            if (!targetId) {
                toast.error("Aucune version sélectionnée.");
                setIsSaving(false);
                return;
            }
            result = await updateSiteConfig(targetId, dataToSave);
        }

        if (result.success) {
            toast.success(
                mode === "create"
                    ? "Nouvelle version créée !"
                    : "Version mise à jour !"
            );
            // Mettre à jour siteData avec les vraies URLs uploadées
            setSiteData(dataToSave);
            // Recharger l'iframe pour qu'elle récupère les nouvelles images
            setIframeReady(false);
            setIframeKey((k) => k + 1);
            const updated = await getAllSiteConfigs();
            setHistory(updated);
            if (mode === "create") {
                const newest = updated[0];
                if (newest)
                    setSelectedVersionId((newest as any)._id?.toString() ?? "");
            }
        } else {
            toast.error("Erreur lors de l'enregistrement.");
        }

        setIsSaving(false);
    };

    const updateRedirect = (
        idx: number,
        key: "label" | "href",
        val: string
    ) => {
        setSiteData((prev: any) => {
            const redirects = [...(prev.redirects ?? [])];
            redirects[idx] = { ...redirects[idx], [key]: val };
            return { ...prev, redirects };
        });
    };

    const removeRedirect = (idx: number) => {
        setSiteData((prev: any) => {
            const redirects = [...(prev.redirects ?? [])];
            redirects.splice(idx, 1);
            return { ...prev, redirects };
        });
    };

    const addRedirect = () => {
        setSiteData((prev: any) => ({
            ...prev,
            redirects: [...(prev.redirects ?? []), { label: "", href: "" }],
        }));
    };

    const sendScrollTo = (anchor: string) => {
        if (iframeRef.current?.contentWindow && siteUrl) {
            iframeRef.current.contentWindow.postMessage(
                { type: "SCROLL_TO", anchor },
                "*"
            );
        }
    };

    const schema = siteData.contentSchema as ContentSchema | undefined;
    const theme = siteData.theme ?? {};
    const header = siteData.header ?? {};
    const redirects: { label: string; href: string }[] =
        siteData.redirects ?? [];

    return (
        <div className="flex h-full overflow-hidden">
            {/* ── Colonne gauche ── */}
            <aside className="w-1/3 min-w-[320px] border-r overflow-y-auto">
                <div className="p-6 space-y-8">
                    {/* ── Sélecteur de versions ── */}
                    <div className="space-y-2 p-4 bg-muted/30 rounded-lg border">
                        <Label className="text-xs font-bold uppercase text-muted-foreground">
                            Historique des sauvegardes
                        </Label>
                        <Select
                            value={selectedVersionId}
                            onValueChange={handleLoadVersion}
                        >
                            <SelectTrigger className="bg-background w-full">
                                <SelectValue placeholder="Sélectionner une version..." />
                            </SelectTrigger>
                            <SelectContent>
                                {history.map((v) => {
                                    const id = (v as any)._id?.toString() ?? "";
                                    return (
                                        <SelectItem key={id} value={id}>
                                            <div className="flex flex-col items-start">
                                                <span className="font-medium">
                                                    {v.versionName}{" "}
                                                    {v.createdAt &&
                                                        format(
                                                            new Date(
                                                                v.createdAt
                                                            ),
                                                            "dd/MM HH:mm",
                                                            { locale: fr }
                                                        )}
                                                </span>
                                                <span className="text-[10px] text-muted-foreground italic">
                                                    {v.isActive
                                                        ? "Version actuelle (Live)"
                                                        : "Ancienne sauvegarde"}
                                                </span>
                                            </div>
                                        </SelectItem>
                                    );
                                })}
                            </SelectContent>
                        </Select>
                        <div className="flex w-full gap-2 mt-2">
                            <Button
                                size="sm"
                                className="flex-1"
                                onClick={handleActivate}
                                disabled={!selectedVersionId || isSaving}
                            >
                                {isSaving
                                    ? "..."
                                    : "Rendre cette version publique"}
                            </Button>
                            <DeleteConfigButton
                                selectedVersionId={selectedVersionId}
                                activeVersion={activeVersion}
                                history={history}
                                setHistory={setHistory}
                                setSiteData={setSiteData}
                                setSelectedVersionId={setSelectedVersionId}
                                setIframeKey={setIframeKey}
                            />
                        </div>
                    </div>

                    {/* ── Accordion ── */}
                    <Accordion
                        type="multiple"
                        defaultValue={defaultOpenSections}
                        onValueChange={(newValues) => {
                            const newlyOpened = newValues.filter(
                                (v) => !openSections.includes(v)
                            );
                            if (newlyOpened.length > 0) {
                                const anchor =
                                    newlyOpened[newlyOpened.length - 1];
                                if (
                                    schema?.sections &&
                                    anchor in schema.sections
                                ) {
                                    sendScrollTo(anchor);
                                }
                            }
                            setOpenSections(newValues);
                        }}
                        className="w-full"
                    >
                        {/* Thème */}
                        <AccordionItem value="theme">
                            <AccordionTrigger className="hover:no-underline">
                                <div className="flex items-center gap-2 font-bold text-base">
                                    <Palette className="w-5 h-5" /> Thème du
                                    site
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="pt-2 space-y-6">
                                <p className="text-sm text-muted-foreground">
                                    Couleurs et styles globaux
                                </p>

                                {/* Paires de polices */}
                                <div className="space-y-3">
                                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                        Paires rapides
                                    </p>
                                    <div className="grid grid-cols-2 gap-1.5">
                                        {FONT_PAIRS.map((pair) => (
                                            <button
                                                key={pair.id}
                                                type="button"
                                                onClick={() => {
                                                    updateData(
                                                        "theme.fonts.title",
                                                        pair.title
                                                    );
                                                    updateData(
                                                        "theme.fonts.body",
                                                        pair.body
                                                    );
                                                }}
                                                className="text-left px-2.5 py-2 rounded-md border bg-card hover:bg-muted/50 transition-colors"
                                            >
                                                <span
                                                    className="block text-[11px] font-semibold leading-tight"
                                                    style={{
                                                        fontFamily: pair.title,
                                                    }}
                                                >
                                                    {pair.name}
                                                </span>
                                                <span className="block text-[9px] text-muted-foreground mt-0.5">
                                                    {pair.title} + {pair.body}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Police des titres */}
                                <div className="space-y-1.5">
                                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                        Police des titres
                                    </p>
                                    <Select
                                        value={theme.fonts?.title ?? ""}
                                        onValueChange={(v) =>
                                            updateData("theme.fonts.title", v)
                                        }
                                    >
                                        <SelectTrigger className="bg-card">
                                            <SelectValue placeholder="Choisir une police...">
                                                <span
                                                    style={{
                                                        fontFamily:
                                                            theme.fonts?.title,
                                                    }}
                                                >
                                                    {theme.fonts?.title ??
                                                        "Choisir..."}
                                                </span>
                                            </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {TITLE_FONTS.map((f) => (
                                                <SelectItem key={f} value={f}>
                                                    <span
                                                        style={{
                                                            fontFamily: f,
                                                        }}
                                                    >
                                                        {f}
                                                    </span>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Police du corps */}
                                <div className="space-y-1.5">
                                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                        Police du corps de texte
                                    </p>
                                    <Select
                                        value={theme.fonts?.body ?? ""}
                                        onValueChange={(v) =>
                                            updateData("theme.fonts.body", v)
                                        }
                                    >
                                        <SelectTrigger className="bg-card">
                                            <SelectValue placeholder="Choisir une police...">
                                                <span
                                                    style={{
                                                        fontFamily:
                                                            theme.fonts?.body,
                                                    }}
                                                >
                                                    {theme.fonts?.body ??
                                                        "Choisir..."}
                                                </span>
                                            </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {BODY_FONTS.map((f) => (
                                                <SelectItem key={f} value={f}>
                                                    <span
                                                        style={{
                                                            fontFamily: f,
                                                        }}
                                                    >
                                                        {f}
                                                    </span>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Couleurs */}
                                <ColorGroup
                                    label="Primaire"
                                    path="theme.primary"
                                    background={
                                        theme.primary?.background ?? "#000000"
                                    }
                                    foreground={
                                        theme.primary?.foreground ?? "#ffffff"
                                    }
                                    onChange={updateData}
                                />
                                <ColorGroup
                                    label="Secondaire"
                                    path="theme.secondary"
                                    background={
                                        theme.secondary?.background ?? "#000000"
                                    }
                                    foreground={
                                        theme.secondary?.foreground ?? "#ffffff"
                                    }
                                    onChange={updateData}
                                />
                                <ColorGroup
                                    label="Accentuation"
                                    path="theme.accent"
                                    background={
                                        theme.accent?.background ?? "#000000"
                                    }
                                    foreground={
                                        theme.accent?.foreground ?? "#ffffff"
                                    }
                                    onChange={updateData}
                                />

                                {/* Arrondi */}
                                <div className="space-y-2">
                                    <Label>Arrondi des bords</Label>
                                    <Select
                                        value={theme.borderRadius ?? "0.5rem"}
                                        onValueChange={(v) =>
                                            updateData("theme.borderRadius", v)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="0rem">
                                                Carré (0px)
                                            </SelectItem>
                                            <SelectItem value="0.3rem">
                                                Léger (4px)
                                            </SelectItem>
                                            <SelectItem value="0.5rem">
                                                Standard (8px)
                                            </SelectItem>
                                            <SelectItem value="1rem">
                                                Arrondi (16px)
                                            </SelectItem>
                                            <SelectItem value="9999px">
                                                Plein (Pilule)
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </AccordionContent>
                        </AccordionItem>

                        {/* En-tête */}
                        <AccordionItem value="header">
                            <AccordionTrigger className="hover:no-underline">
                                <div className="flex items-center gap-2 font-bold text-base">
                                    <Settings2 className="w-5 h-5" /> En-tête
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="pt-2 space-y-4">
                                <div className="space-y-1.5">
                                    <Label>Nom du site</Label>
                                    <Input
                                        value={header?.brandName ?? ""}
                                        onChange={(e) =>
                                            updateData(
                                                "header.brandName",
                                                e.target.value
                                            )
                                        }
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>URL du logo</Label>
                                    <Input
                                        value={header.logoUrl ?? ""}
                                        onChange={(e) =>
                                            updateData(
                                                "header.logoUrl",
                                                e.target.value
                                            )
                                        }
                                        placeholder="https://..."
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Bouton CTA — texte</Label>
                                    <Input
                                        value={header.ctaButton?.label ?? ""}
                                        onChange={(e) =>
                                            updateData(
                                                "header.ctaButton.label",
                                                e.target.value
                                            )
                                        }
                                    />
                                </div>
                                <UrlField
                                    label="Bouton CTA — lien"
                                    value={header.ctaButton?.href ?? ""}
                                    redirects={redirects}
                                    onChange={(v) =>
                                        updateData("header.ctaButton.href", v)
                                    }
                                />
                            </AccordionContent>
                        </AccordionItem>

                        {/* Sections dynamiques depuis contentSchema */}
                        {schema?.sections &&
                            Object.entries(schema.sections).map(
                                ([sectionKey, section]) => (
                                    <AccordionItem
                                        key={sectionKey}
                                        value={sectionKey}
                                    >
                                        <AccordionTrigger className="hover:no-underline">
                                            <div className="flex items-center gap-2 font-bold text-base">
                                                <Layout className="w-5 h-5" />
                                                {section.label}
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent className="pt-2">
                                            <div
                                                className="space-y-4"
                                                onClick={() =>
                                                    sendScrollTo(sectionKey)
                                                }
                                            >
                                                {Object.entries(
                                                    section.fields
                                                ).map(([fieldKey, field]) => {
                                                    const value =
                                                        siteData.content?.[
                                                            sectionKey
                                                        ]?.[fieldKey] ??
                                                        field.defaultValue ??
                                                        "";
                                                    if (
                                                        field.type === "image"
                                                    ) {
                                                        const dotPath = `content.${sectionKey}.${fieldKey}`;
                                                        return (
                                                            <ImageField
                                                                key={
                                                                    selectedVersionId +
                                                                    dotPath +
                                                                    iframeKey
                                                                }
                                                                label={
                                                                    field.label
                                                                }
                                                                value={value}
                                                                onFileSelect={(
                                                                    file: File
                                                                ) => {
                                                                    setPendingFiles(
                                                                        (
                                                                            prev
                                                                        ) => ({
                                                                            ...prev,
                                                                            [dotPath]:
                                                                                {
                                                                                    file,
                                                                                    oldUrl: value,
                                                                                },
                                                                        })
                                                                    );
                                                                }}
                                                            />
                                                        );
                                                    }
                                                    if (
                                                        field.type ===
                                                        "textarea"
                                                    ) {
                                                        return (
                                                            <div
                                                                key={fieldKey}
                                                                className="space-y-1.5"
                                                            >
                                                                <Label>
                                                                    {
                                                                        field.label
                                                                    }
                                                                </Label>
                                                                <Textarea
                                                                    value={
                                                                        value
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) =>
                                                                        updateData(
                                                                            `content.${sectionKey}.${fieldKey}`,
                                                                            e
                                                                                .target
                                                                                .value
                                                                        )
                                                                    }
                                                                    rows={3}
                                                                />
                                                            </div>
                                                        );
                                                    }
                                                    if (field.type === "url") {
                                                        return (
                                                            <UrlField
                                                                key={fieldKey}
                                                                label={
                                                                    field.label
                                                                }
                                                                value={value}
                                                                redirects={
                                                                    redirects
                                                                }
                                                                onChange={(v) =>
                                                                    updateData(
                                                                        `content.${sectionKey}.${fieldKey}`,
                                                                        v
                                                                    )
                                                                }
                                                            />
                                                        );
                                                    }
                                                    return (
                                                        <div
                                                            key={fieldKey}
                                                            className="space-y-1.5"
                                                        >
                                                            <Label>
                                                                {field.label}
                                                            </Label>
                                                            <Input
                                                                value={value}
                                                                onChange={(e) =>
                                                                    updateData(
                                                                        `content.${sectionKey}.${fieldKey}`,
                                                                        e.target
                                                                            .value
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                )
                            )}
                    </Accordion>

                    {/* ── Actions ── */}
                    <div className="grid grid-cols-2 gap-3 pb-4">
                        <Button
                            variant="secondary"
                            onClick={() => {
                                const v = history.find(
                                    (c) =>
                                        (c as any)._id?.toString() ===
                                        selectedVersionId
                                );
                                if (v) setSiteData(v);
                            }}
                        >
                            Réinitialiser
                        </Button>
                        <SaveDialog
                            handleSave={handleSave}
                            isSaving={isSaving}
                            selectedVersionId={selectedVersionId}
                            selectedVersionName={siteData.versionName}
                        />
                    </div>
                </div>
            </aside>

            {/* ── Preview droite ── */}
            <main className="flex-1 flex flex-col overflow-hidden">
                {/* Toggle desktop / mobile */}
                <div className="h-12 flex items-center justify-center gap-5 px-4 border-b shrink-0">
                    <button
                        onClick={() => setPreviewMode("desktop")}
                        className={cn(
                            "p-2 rounded transition-colors",
                            previewMode === "desktop"
                                ? "bg-primary/10 text-primary"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Laptop size={22} />
                    </button>
                    <button
                        onClick={() => setPreviewMode("phone")}
                        className={cn(
                            "p-2 rounded transition-colors",
                            previewMode === "phone"
                                ? "bg-primary/10 text-primary"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Smartphone size={22} />
                    </button>
                    {siteUrl && (
                        <span className="text-xs text-muted-foreground ml-auto truncate max-w-60">
                            {siteUrl}
                        </span>
                    )}
                </div>

                {/* Zone preview */}
                {siteUrl ? (
                    <div
                        ref={containerRef}
                        className="flex-1 flex justify-center items-center overflow-hidden relative bg-muted/20"
                    >
                        <div
                            style={{
                                width: previewWidth * scale,
                                height: previewHeight * scale,
                                position: "relative",
                            }}
                            className="shadow-2xl rounded-2xl"
                        >
                            <div
                                style={{
                                    width: previewWidth,
                                    height: previewHeight,
                                    transform: `scale(${scale})`,
                                    transformOrigin: "top left",
                                    position: "absolute",
                                }}
                            >
                                <iframe
                                    key={iframeKey}
                                    ref={iframeRef}
                                    src={`${siteUrl}?preview=true`}
                                    className="w-full h-full border-0 rounded-2xl bg-white"
                                    style={{
                                        opacity: iframeReady ? 1 : 0,
                                        transition: "opacity 0.2s",
                                    }}
                                    title="Preview du site public"
                                    onLoad={() => {
                                        iframeRef.current?.contentWindow?.postMessage(
                                            {
                                                type: "PREVIEW_DATA",
                                                data: siteData,
                                            },
                                            "*"
                                        );
                                        setIframeReady(true);
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center px-8 bg-muted/20">
                        <p className="text-sm font-medium">
                            Aucun site public configuré
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Ajoutez l'URL du site dans les paramètres de
                            l'établissement pour activer la preview.
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}
