"use client";

import { useEffect, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function SaveDialog({
    handleSave,
    isSaving,
    selectedVersionId,
    selectedVersionName,
}: {
    handleSave: (name: string, mode: "update" | "create", id?: string) => void;
    isSaving: boolean;
    selectedVersionId: string;
    selectedVersionName?: string;
}) {
    const [name, setName] = useState("");
    const [mode, setMode] = useState<"update" | "create">("create");
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (selectedVersionName) setName(selectedVersionName);
    }, [selectedVersionName]);

    useEffect(() => {
        setMode(selectedVersionId ? "update" : "create");
    }, [selectedVersionId]);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="flex-1" disabled={isSaving}>
                    {isSaving ? "Enregistrement..." : "Enregistrer les modifications"}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Sauvegarder la configuration</DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    <div className="space-y-2">
                        <Label>Nom de cette version</Label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="ex: Version printemps 2025"
                        />
                    </div>

                    <RadioGroup
                        value={mode}
                        onValueChange={(v: "update" | "create") => setMode(v)}
                    >
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="update" id="update" />
                            <Label htmlFor="update">
                                Mettre à jour (écraser la version chargée)
                            </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="create" id="create" />
                            <Label htmlFor="create">
                                Créer une nouvelle version (historisation)
                            </Label>
                        </div>
                    </RadioGroup>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Annuler
                    </Button>
                    <Button
                        onClick={() => {
                            handleSave(name, mode, selectedVersionId);
                            setOpen(false);
                        }}
                        disabled={isSaving}
                    >
                        Confirmer la sauvegarde
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
