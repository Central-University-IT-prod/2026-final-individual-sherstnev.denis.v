// для большей красоты использовал ИИ в дизайне компонента

import { useState } from "react";
import useGameStore from "@/stores/gameStore";
import { cn } from "@/lib/utils";
import { Keycap } from "@/components/ui/keycap";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export function Players({
  variant = "default",
  catSelected,
}: {
  variant?: "default" | "cat" | "auction";
  catSelected?: (playerId: number) => void;
}) {
  const { players, currentPlayer, devMode, setPlayerPoints } = useGameStore();
  const { t } = useTranslation();
  const [editingValues, setEditingValues] = useState<{
    [playerId: number]: string | null;
  }>({});

  return variant === "default" ? (
    <div className="flex gap-5 min-h-10">
      {players.map((player) => (
        <div
          key={player.id}
          className={cn(
            "flex items-center gap-3 p-1.5 pr-4 rounded-xl transition-all border-2",
            currentPlayer === player.id
              ? "bg-secondary/50 border-yellow-400 shadow-sm"
              : "bg-secondary/50 border-transparent opacity-80",
          )}
        >
          <div className="scale-95 origin-center">
            <Keycap>{player.key}</Keycap>
          </div>

          <div className="flex flex-col justify-center -ml-1">
            <div className="flex items-baseline gap-1.5 h-6">
              {devMode ? (
                <div className="relative group/input">
                  <input
                    type="number"
                    onChange={(e) => {
                      const rawValue = e.target.value;
                      setEditingValues((prev) => ({
                        ...prev,
                        [player.id]: rawValue,
                      }));

                      if (rawValue === "" || rawValue === "-") {
                        return;
                      }

                      const numValue = Number(rawValue);

                      if (isNaN(numValue)) {
                        toast.error(t("reg.errors.invalidNumber"));
                        return;
                      }

                      setPlayerPoints(player.id, numValue);
                    }}
                    onBlur={() => {
                      if (
                        editingValues[player.id] === "" ||
                        editingValues[player.id] === "-"
                      ) {
                        setPlayerPoints(player.id, 0);
                      }
                      setEditingValues((prev) => ({
                        ...prev,
                        [player.id]: null,
                      }));
                    }}
                    value={
                      editingValues[player.id] !== null &&
                      editingValues[player.id] !== undefined
                        ? (editingValues[player.id] ?? "")
                        : String(player.points)
                    }
                    className={cn(
                      "w-20 bg-primary/5 text-xl font-bold text-left font-mono",
                      "border-2 border-dashed border-primary/30 hover:border-primary",
                      "focus:border-solid focus:border-primary focus:bg-primary/10",
                      "outline-none transition-all rounded-sm appearance-none m-0",
                      "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
                    )}
                  />
                  <div className="absolute -top-1 -right-1 size-1.5 bg-primary rounded-full animate-pulse" />
                </div>
              ) : (
                <span className="font-mono text-xl font-bold leading-none inline-block w-20 text-left mt-2">
                  {player.points}
                </span>
              )}
            </div>
            <span className="text-xs font-medium truncate leading-tight mt-2">
              {player.name}
            </span>
          </div>
        </div>
      ))}
    </div>
  ) : variant === "cat" ? (
    <div className="flex gap-5 min-h-10 justify-center">
      {players
        .filter((p) => p.id != currentPlayer)
        .map((player) => (
          <div
            key={player.id}
            onClick={() => catSelected?.(player.id)}
            className={cn(
              "group relative flex flex-col items-center justify-center",
              "min-w-24 px-4 py-3 rounded-xl cursor-pointer transition-all",
              "bg-white dark:bg-slate-800 border-b-4 border-slate-200 dark:border-slate-950",
              "hover:bg-slate-50 dark:hover:bg-slate-700",
              "active:border-b-0 active:translate-y-1 shadow-sm hover:shadow-md",
              "text-slate-900 dark:text-white",
            )}
          >
            <span className="font-mono text-3xl font-black leading-none text-primary group-hover:text-yellow-500 transition-colors">
              {player.points}
            </span>

            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 mt-1">
              {player.name}
            </span>

            <div className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-slate-100 dark:bg-white/10 group-hover:bg-yellow-400" />
          </div>
        ))}
    </div>
  ) : (
    ""
  );
}
