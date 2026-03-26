// этот алерт частично был сгенерировал с помощью ИИ

import { useEffect, useState } from "react";
import useGameStore from "@/stores/gameStore";
import { Button } from "@/components/ui/button";
import { Medal, Crown } from "lucide-react";
import { useTranslation } from "react-i18next";
import medalCatMeme from "@/assets/medalmeme.webp";
import medalCat from "@/assets/medalcat.webp";

export function RoundEnd({ onContinue }: { onContinue?: () => void }) {
  const { players, currentStep } = useGameStore();
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const sortedPlayers = [...players].sort((a, b) => b.points - a.points);

  useEffect(() => {
    setVisible(true);
    setIsExiting(false);
  }, []);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      setVisible(false);
      if (onContinue) {
        onContinue();
      }
    }, 400);
  };

  const RankIcon = ({ index }: { index: number }) => {
    if (index === 0)
      return <Crown className="size-5 text-yellow-500 fill-yellow-500/20" />;
    if (index === 1)
      return (
        <Medal className="size-5 text-slate-400 fill-slate-400/20 dark:text-slate-500" />
      );
    if (index === 2)
      return (
        <Medal className="size-5 text-amber-700 fill-amber-700/20 dark:text-amber-600" />
      );
    return (
      <span className="text-sm font-bold text-gray-400 dark:text-gray-600 w-5 text-center">
        {index + 1}
      </span>
    );
  };

  if (!visible && !isExiting) return null;

  return (
    <>
      <div className="fixed inset-0 z-30 bg-background transition-opacity" />

      <div
        className={`fixed z-40 flex flex-col w-[90vw] max-w-md max-h-[70vh] mt-5 ${
          isExiting ? "animate-scale-out" : "animate-scale-in"
        }`}
      >
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col border dark:border-slate-800 max-h-[80vh]">
          <div className="bg-slate-900 dark:bg-slate-950 px-6 py-3 text-center flex items-center flex-col gap-1.5 shrink-0">
            <img
              src={currentStep === 1 ? medalCatMeme : medalCat}
              alt={t("alerts.roundEnd.medalAlt")}
              className="rounded-xl h-16 object-contain"
            />
            <h2 className="text-xl font-bold text-white tracking-tight">
              {t("alerts.roundEnd.title")}
            </h2>
          </div>

          <div className="px-3 py-4 space-y-1.5 bg-slate-50 dark:bg-slate-950/50 overflow-y-auto flex-1 min-h-0">
            {sortedPlayers.map((player, index) => (
              <div
                key={player.id}
                className={`flex items-center justify-between px-3 py-2 rounded-xl border shadow-sm animate-list-item
                  transition-colors duration-200
                  bg-white border-slate-200
                  dark:bg-slate-800 dark:border-slate-700
                  ${
                    index === 0
                      ? "border-yellow-200 bg-yellow-50/50 dark:bg-yellow-500/10 dark:border-yellow-600/50"
                      : ""
                  }
                `}
                style={{ animationDelay: `${index * 100 + 300}ms` }}
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-8 rounded-full bg-slate-100 shadow-inner dark:bg-slate-700/50 shrink-0">
                    <RankIcon index={index} />
                  </div>
                  <div>
                    <p
                      className={`font-semibold leading-tight ${
                        index === 0
                          ? "text-slate-900 dark:text-slate-100"
                          : "text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {player.name}
                    </p>
                    {index === 0 && (
                      <span className="text-xs text-yellow-600 font-medium dark:text-yellow-400">
                        {t("alerts.roundEnd.leader")}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <span className="block text-lg font-bold text-slate-900 leading-none dark:text-slate-100">
                    {player.points}
                  </span>
                  <span className="text-xs text-slate-400 font-medium dark:text-slate-500">
                    {t("alerts.roundEnd.points")}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="px-4 py-3 bg-white border-t border-slate-100 dark:bg-slate-900 dark:border-slate-800 shrink-0">
            <Button
              className={`w-full py-5 rounded-xl font-bold shadow-lg transition-all active:scale-[0.98]
                bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/20
                dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 dark:shadow-black/40
              `}
              onClick={handleClose}
            >
              {t("alerts.roundEnd.nextRound")}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
