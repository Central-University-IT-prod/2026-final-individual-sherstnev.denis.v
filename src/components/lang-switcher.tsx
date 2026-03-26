import { Check, Languages } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "react-i18next";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";

const LANGUAGES = [
    { code: "ru", label: "Русский", flag: "🇷🇺" },
    { code: "en", label: "English", flag: "🇬🇧" },
] as const;

export function LanguageSwitcher() {
    const { t, i18n } = useTranslation();
    const currentLang = i18n.language?.startsWith("ru") ? "ru" : "en";

    return (
        <Tooltip>
            <DropdownMenu modal={false}>
                <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                        <Button
                            size="icon"
                            variant="outline"
                            aria-label={t("layout.language")}
                        >
                            <Languages className="size-4" />
                        </Button>
                    </DropdownMenuTrigger>
                </TooltipTrigger>

                <DropdownMenuContent align="end" className="min-w-36">
                    <DropdownMenuLabel className="text-xs">
                        {t("layout.language")}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {LANGUAGES.map(({ code, label, flag }) => (
                        <DropdownMenuItem
                            key={code}
                            onClick={() => i18n.changeLanguage(code)}
                            className="gap-2 cursor-pointer"
                        >
                            <span>{flag}</span>
                            <span className="flex-1">{label}</span>
                            {currentLang === code && (
                                <Check className="size-3.5 text-primary" />
                            )}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
            <TooltipContent>{t("layout.language")}</TooltipContent>
        </Tooltip>
    );
}
