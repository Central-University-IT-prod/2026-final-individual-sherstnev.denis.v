// взято с shadcn 

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTranslation } from 'react-i18next';

export function ModeToggle() {
    const { theme, setTheme } = useTheme();

    const { t } = useTranslation();

    const toggleTheme = () => {
        let effective: "dark" | "light";
        if (theme === "system") {
            effective = window.matchMedia("(prefers-color-scheme: dark)").matches
                ? "dark"
                : "light";
        } else {
            effective = theme;
        }

        const next = effective === "dark" ? "light" : "dark";
        setTheme(next);
    };

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    variant="outline"
                    size="icon"
                    onClick={toggleTheme}
                    title="Переключить тему"
                >
                    <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    <span className="sr-only">Toggle theme</span>
                </Button>
            </TooltipTrigger>
            <TooltipContent>{t("layout.changeTheme")}</TooltipContent>
        </Tooltip>
    );
}
