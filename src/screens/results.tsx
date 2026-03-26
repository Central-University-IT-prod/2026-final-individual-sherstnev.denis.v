import { useEffect, useMemo } from "react";
import confetti from "@hiseb/confetti";
import useGameStore from "@/stores/gameStore";
import { Button } from "@/components/ui/button";
import { Link } from "react-router";
import { Gamepad2, Crown, Trophy, Medal } from "lucide-react";
import useStatsStore from "@/stores/statsStore";
import { useTranslation } from "react-i18next";

export default function ResultsScreen() {
  const { players, resetGame } = useGameStore();
  const { currentGame, setDateEnd, saveGame } = useStatsStore();
  const { t } = useTranslation();

  useEffect(() => {
    confetti({
      position: { x: 0, y: 0 },
      count: 100,
      size: 2,
      velocity: 200,
      fade: false,
    });
    confetti({
      position: { x: document.body.clientWidth, y: 0 },
      count: 100,
      size: 2,
      velocity: 200,
      fade: false,
    });
    if (!currentGame.dateEnd && currentGame.dateStart) {
      setDateEnd(new Date());
      saveGame(players);
    }
  }, []);

  const { first, second, third, rest } = useMemo(() => {
    const sorted = [...players].sort((a, b) => b.points - a.points);
    const uniqueScores = [...new Set(sorted.map((p) => p.points))];

    return {
      first: sorted.filter((p) => p.points === uniqueScores[0]),
      second:
        uniqueScores.length > 1
          ? sorted.filter((p) => p.points === uniqueScores[1])
          : [],
      third:
        uniqueScores.length > 2
          ? sorted.filter((p) => p.points === uniqueScores[2])
          : [],
      rest: sorted.filter((p) => !uniqueScores.slice(0, 3).includes(p.points)),
    };
  }, [players]);

  return (
    <div className="flex flex-col items-center justify-between py-6 gap-8">
      <div className="text-center space-y-2">
        <h1 className="text-5xl font-black tracking-tighter uppercase italic text-primary drop-shadow-sm">
          {t("results.title")}
        </h1>
        <p className="text-muted-foreground font-medium">
          {t("results.subtitle")}
        </p>
      </div>

      <div className="w-full px-4 mt-15">
        <div className="flex flex-wrap items-end justify-center gap-4 md:gap-8 mb-10">
          {second.length > 0 && (
            <div className="order-2 md:order-1 flex flex-col items-center animate-in slide-in-from-bottom-4 duration-500">
              <Medal className="text-slate-400 mb-2" size={32} />
              <div className="bg-slate-100 dark:bg-slate-800 border-b-4 border-slate-300 p-4 rounded-2xl w-32 shadow-md text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  {t("results.place2")}
                </span>
                {second.map((p) => (
                  <div key={p.id} className="mt-1">
                    <div className="font-bold truncate text-sm">{p.name}</div>
                    <div className="font-black text-lg text-primary">
                      {p.points}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="order-1 md:order-2 flex flex-col items-center scale-110 md:scale-125 z-10 animate-in zoom-in duration-300">
            <div className="relative">
              <Crown
                className="text-yellow-500 absolute -top-10 left-1/2 -translate-x-1/2 animate-bounce"
                size={48}
                fill="currentColor"
              />
              <div className="bg-linear-to-b from-yellow-400 to-yellow-600 p-1 rounded-[2rem] shadow-[0_10px_40px_-10px_rgba(234,179,8,0.5)]">
                <div className="bg-white dark:bg-slate-900 rounded-[1.8rem] p-6 text-center flex gap-2 flex-col">
                  <span className="text-xs font-black text-yellow-600 uppercase tracking-[0.2em]">
                    {t("results.winner")}
                  </span>
                  <div className="flex gap-5 justify-center">
                    {first.map((p) => (
                      <div key={p.id} className="mt-2">
                        <div className="font-black truncate text-lg uppercase">
                          {p.name}
                        </div>
                        <div className="font-black text-3xl text-yellow-600 drop-shadow-sm">
                          {p.points}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {third.length > 0 && (
            <div className="order-3 flex flex-col items-center animate-in slide-in-from-bottom-4 duration-700">
              <Trophy className="text-orange-600/70 mb-2" size={32} />
              <div className="bg-orange-50 dark:bg-orange-900/10 border-b-4 border-orange-200 p-4 rounded-2xl w-32 shadow-md text-center">
                <span className="text-[10px] font-bold text-orange-700/60 uppercase tracking-widest">
                  {t("results.place3")}
                </span>
                {third.map((p) => (
                  <div key={p.id} className="mt-1">
                    <div className="font-bold truncate text-sm">{p.name}</div>
                    <div className="font-black text-lg text-primary">
                      {p.points}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {rest.length > 0 && (
          <div className="max-w-md mx-auto space-y-2 bg-secondary/20 p-4 rounded-3xl border border-dashed">
            <p className="text-center text-[10px] font-black uppercase text-muted-foreground tracking-[0.3em] mb-2">
              {t("results.others")}
            </p>
            {rest.map((p, idx) => (
              <div
                key={p.id}
                className="flex justify-between items-center bg-background/60 px-4 py-2 rounded-xl border"
              >
                <span className="font-bold text-sm text-muted-foreground">
                  {idx + 4}. {p.name}
                </span>
                <span className="font-black text-primary">{p.points}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-4">
        <Button
          onClick={resetGame}
          className="font-bold uppercase tracking-wider h-12 px-8 flex items-center gap-3"
        >
          <span>{t("results.newGame")}</span>
          <Gamepad2 className="size-6" />
        </Button>
        <Button
          variant="outline"
          className="font-bold uppercase tracking-wider h-12 px-8"
          onClick={resetGame}
          asChild
        >
          <Link to="/">{t("results.home")}</Link>
        </Button>
      </div>
    </div>
  );
}
