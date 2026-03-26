// дизайн для keycap подсмотрел в открытых источниках

import { type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Keycap = ({ children }: { children: ReactNode }) => {
    return (
        <Button
            className={cn(
                "size-12 active:translate-y-0.5 transition-all",
                "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100",
                "border-b-4 border-slate-300 dark:border-slate-950",
                "hover:bg-slate-200 dark:hover:bg-slate-700",
                "active:border-b-0",
                "font-bold uppercase text-xl tracking-wider shadow-md",
            )}
        >
            {children}
        </Button>
    );
};
