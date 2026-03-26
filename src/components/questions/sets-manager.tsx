import { useRef, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
    Download,
    Upload,
    Plus,
    Trash2,
    Layers,
    Pencil,
    Check,
    X,
} from "lucide-react";
import { toast } from "sonner";
import questionStore from "@/stores/questionStore";

export function SetsManager() {
    const { t } = useTranslation();
    const {
        sets,
        activeSetId,
        createSet,
        switchSet,
        renameSet,
        deleteSet,
        importThemesAsSet,
        exportActiveSet,
    } = questionStore();

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const renameInputRef = useRef<HTMLInputElement | null>(null);
    const [isRenaming, setIsRenaming] = useState(false);
    const [renameValue, setRenameValue] = useState("");

    const activeSet = sets.find((s) => s.id === activeSetId) ?? sets[0];
    const activeId = activeSetId ?? sets[0]?.id;

    const startRename = () => {
        setRenameValue(activeSet?.name ?? "");
        setIsRenaming(true);
    };

    const commitRename = () => {
        if (!activeId || !renameValue.trim()) {
            setIsRenaming(false);
            return;
        }
        renameSet(activeId, renameValue.trim());
        toast.success(t("questionsEditor.toastSetRenamed"));
        setIsRenaming(false);
    };

    const cancelRename = () => setIsRenaming(false);

    useEffect(() => {
        if (isRenaming) {
            renameInputRef.current?.focus();
            renameInputRef.current?.select();
        }
    }, [isRenaming]);

    const handleCreate = () => {
        const name = `${t("questionsEditor.newSet")} ${sets.length + 1}`;
        createSet(name, []);
        toast.success(t("questionsEditor.toastSetCreated"));
    };

    const handleSwitch = (v: string) => {
        switchSet(Number(v));
        toast.success(t("questionsEditor.toastSetSwitched"));
    };

    const handleDelete = () => {
        if (!activeId) return;
        deleteSet(activeId);
        toast.success(t("questionsEditor.toastSetDeleted"));
    };

    const handleExport = () => {
        const data = exportActiveSet();
        if (!data) {
            toast.error(t("questionsEditor.toastExportFailed"));
            return;
        }
        const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "questions-set.json";
        a.click();
        URL.revokeObjectURL(url);
        toast.success(t("questionsEditor.toastExported"));
    };

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
            const txt = await f.text();
            const parsed = JSON.parse(txt);
            const ok = importThemesAsSet(parsed, f.name || undefined);
            if (!ok) {
                toast.error(t("questionsEditor.toastImportFailed"));
            } else {
                toast.success(t("questionsEditor.toastImported"));
            }
        } catch {
            toast.error(t("questionsEditor.toastImportFailed"));
        } finally {
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    return (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="flex items-center gap-2.5 px-5 py-3.5 border-b border-border bg-muted/40">
                <Layers className="size-4 text-muted-foreground shrink-0" />
                <span className="text-sm font-semibold tracking-wide text-foreground">
                    {t("questionsEditor.setsLabel")}
                </span>
                {activeSet && !isRenaming && (
                    <span className="ml-1 rounded-full bg-primary/10 text-primary text-xs font-medium px-2 py-0.5">
                        {activeSet.name}
                    </span>
                )}
            </div>

            <div className="px-5 py-4 flex flex-wrap items-center gap-3">
                <Select
                    value={String(activeId ?? "")}
                    onValueChange={handleSwitch}
                >
                    <SelectTrigger className="w-44">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {sets.map((s) => (
                            <SelectItem key={s.id} value={String(s.id)}>
                                {s.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {isRenaming ? (
                    <div className="flex items-center gap-1.5">
                        <Input
                            ref={renameInputRef}
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") commitRename();
                                if (e.key === "Escape") cancelRename();
                            }}
                            className="h-8 w-40 text-sm"
                        />
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950/30"
                            onClick={commitRename}
                        >
                            <Check className="size-3.5" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground hover:text-foreground"
                            onClick={cancelRename}
                        >
                            <X className="size-3.5" />
                        </Button>
                    </div>
                ) : (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={startRename}
                        disabled={sets.length === 0}
                    >
                        <Pencil className="size-3.5" />
                        {t("questionsEditor.renameSetButton")}
                    </Button>
                )}

                <div className="h-7 w-px bg-border" />

                <Button variant="outline" size="sm" onClick={handleCreate}>
                    <Plus className="size-3.5" />
                    {t("questionsEditor.newSetButton")}
                </Button>

                <Button variant="outline" size="sm" onClick={handleExport}>
                    <Upload className="size-3.5" />
                    {t("questionsEditor.exportSet")}
                </Button>

                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <Download className="size-3.5" />
                    {t("questionsEditor.importSet")}
                </Button>

                <div className="flex-1" />

                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={sets.length === 0}
                            className="border-destructive/30 bg-destructive/5 hover:bg-destructive/10 text-destructive hover:text-destructive"
                        >
                            <Trash2 className="size-3.5" />
                            {t("questionsEditor.deleteSetButton")}
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>
                                {t("questionsEditor.deleteSetConfirmTitle")}
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                                {t(
                                    "questionsEditor.deleteSetConfirmDescription",
                                    { name: activeSet?.name },
                                )}
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>
                                {t("questionsEditor.cancel")}
                            </AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleDelete}
                                variant={"destructive"}
                            >
                                <Trash2 className="size-3.5" />
                                <span>
                                    {t("questionsEditor.deleteSetButton")}
                                </span>
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={handleFile}
                />
            </div>
        </div>
    );
}
