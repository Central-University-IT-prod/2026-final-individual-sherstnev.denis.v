// этот алерт частично был сгенерировал с помощью ИИ

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Lock, Trophy, Users, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import useGameStore from "@/stores/gameStore";
import { useTranslation } from "react-i18next";

export function FinalAlert({
  theme,
  onClose,
  onBetsSelected,
}: {
  theme: string;
  onClose?: () => void;
  onBetsSelected: (bets: { [playerId: number]: number }) => void;
}) {
  const { finalPlayers, devMode, setCurrentStep } = useGameStore();
  const players = finalPlayers;
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [step, setStep] = useState<"players" | "bets">("players");

  const [bets, setBets] = useState<{ [playerId: number]: number }>({});
  const [confirmedBets, setConfirmedBets] = useState<{
    [playerId: number]: boolean;
  }>({});
  const [revealedPlayers, setRevealedPlayers] = useState<number[]>([]);

  useEffect(() => {
    setVisible(true);
    setIsExiting(false);
    setStep("players");
    setRevealedPlayers([]);

    const initialBets: { [key: number]: number } = {};
    const initialConfirmed: { [key: number]: boolean } = {};

    players.forEach((p, i) => {
      initialBets[p.id] = 0;
      initialConfirmed[p.id] = false;
      setTimeout(
        () => {
          setRevealedPlayers((prev) => [...prev, i]);
        },
        500 + i * 200,
      );
    });

    setBets(initialBets);
    setConfirmedBets(initialConfirmed);
  }, [players]);

  const handleContinueToBets = () => {
    setIsExiting(true);
    setTimeout(() => {
      setIsExiting(false);
      setStep("bets");
    }, 400);
  };

  const confirmPlayerBet = (player: (typeof players)[0]) => {
    const currentBet = bets[player.id] || 0;

    if (currentBet < 1) {
      toast.error(t("alerts.finalBets.minBetError"));
      return;
    }

    if (currentBet > player.points) {
      toast.error(t("alerts.finalBets.maxBetError", { points: player.points }));
      return;
    }

    setConfirmedBets((prev) => ({ ...prev, [player.id]: true }));
    toast.success(t("alerts.finalBets.betAccepted", { name: player.name }));
  };

  const handleAdd100 = (player: (typeof players)[0]) => {
    const currentBet = bets[player.id] || 0;
    const newBet = currentBet + 100;

    if (newBet > player.points) {
      toast.error(t("alerts.finalBets.notEnoughFunds"));
      return;
    }

    setBets((prev) => ({ ...prev, [player.id]: newBet }));
  };

  const handleStartFinal = () => {
    const allConfirmed = players.every((p) => confirmedBets[p.id]);

    if (!allConfirmed) {
      toast.error(t("alerts.finalBets.allMustConfirm"));
      return;
    }

    setIsExiting(true);
    setTimeout(() => {
      setVisible(false);
      setIsExiting(false);
      onBetsSelected(bets);
      if (onClose) onClose();
    }, 500);
  };

  if (!visible && !isExiting) return null;

  return (
    <>
      <style>
        {`
        @keyframes scaleIn {
            0% { transform: translate(-50%, -50%) scale(0.9); opacity: 0; border-radius: 100%; }
            100% { transform: translate(-50%, -50%) scale(1); opacity: 1; border-radius: 0; }
        }
        @keyframes scaleOut {
            0% { transform: translate(-50%, -50%) scale(1); opacity: 1; border-radius: 0; }
            100% { transform: translate(-50%, -50%) scale(0.9); opacity: 0; border-radius: 100%; }
        }
        @keyframes fadeInUp {
            0% { opacity: 0; transform: translateY(20px); }
            100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeOutDown {
            0% { opacity: 1; transform: translateY(0); }
            100% { opacity: 0; transform: translateY(20px); }
        }
        @keyframes playerReveal {
            0% { opacity: 0; transform: translateX(-16px) scale(0.96); }
            100% { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes shimmer {
            0% { background-position: -200% center; }
            100% { background-position: 200% center; }
        }
        .animate-scale-in { animation: scaleIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; top: 50%; left: 50%; }
        .animate-scale-out { animation: scaleOut 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards; top: 50%; left: 50%; }
        .animate-fade-in-up { animation: fadeInUp 0.4s ease-out forwards; animation-delay: 0.4s; opacity: 0; }
        .animate-fade-out-down { animation: fadeOutDown 0.4s ease-in forwards; opacity: 1; }
        .animate-player-reveal { animation: playerReveal 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .shimmer-text {
            background: linear-gradient(90deg, hsl(var(--primary)) 0%, hsl(var(--primary) / 0.6) 40%, hsl(var(--primary)) 60%, hsl(var(--primary) / 0.6) 100%);
            background-size: 200% auto;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            animation: shimmer 3s linear infinite;
        }
      `}
      </style>

      <div className="fixed inset-0 z-30 bg-background" aria-hidden />

      <div
        className={`fixed z-40 flex flex-col items-center justify-center w-screen h-screen pt-10 ${
          isExiting ? "animate-scale-out" : "animate-scale-in"
        }`}
        role="alert"
      >
        {step === "players" ? (
          <div
            className={`relative flex flex-col items-center text-center max-w-2xl w-full px-8 ${
              isExiting ? "animate-fade-out-down" : "animate-fade-in-up"
            }`}
          >
            <div className="flex items-center justify-center mb-4 size-16 rounded-full bg-primary/10 border-2 border-primary/20">
              <Trophy className="size-8 text-primary" />
            </div>

            <h2 className="text-5xl font-black mb-4 text-primary tracking-tight uppercase italic">
              {t("alerts.finalBets.title")}
            </h2>
            <p className="text-muted-foreground mb-1">
              {t("alerts.finalBets.theme")}{" "}
              <span className="text-foreground font-semibold">{theme}</span>
            </p>

            <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-8 mt-1">
              <Users className="size-4" />
              <span>
                {t("alerts.finalBets.only")}{" "}
                {t("alerts.finalBets.playersCount", {
                  count: players.length,
                })}{" "}
                {t("alerts.finalBets.playersInFinal")}
              </span>
            </div>

            <div className="w-full flex flex-col gap-2 mb-8">
              {players.map((player, i) => {
                const isRevealed = revealedPlayers.includes(i);

                return (
                  <div
                    key={player.id}
                    className={`flex items-center justify-between gap-4 p-3 px-5 rounded-lg border-2 border-zinc-200 bg-secondary/30 shadow-sm ${
                      isRevealed ? "animate-player-reveal" : "opacity-0"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center size-8 rounded-full bg-primary/10 text-primary font-black text-sm">
                        {i + 1}
                      </div>
                      <span className="font-bold text-lg">{player.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
                      <span>{player.points}</span>
                    </div>
                  </div>
                );
              })}

              {players.length === 0 && (
                <p className="text-muted-foreground py-6">
                  {t("alerts.finalBets.noPlayers")}
                </p>
              )}
            </div>

            <Button
              className="font-bold uppercase tracking-wider h-12 px-8"
              onClick={handleContinueToBets}
            >
              {t("alerts.finalBets.makeBets")}
              <ChevronRight className="size-5 ml-1" />
            </Button>
          </div>
        ) : (
          <div className="relative flex flex-col items-center text-center max-w-2xl w-full px-8 animate-fade-in-up">
            <h2 className="text-5xl font-black mb-4 text-primary tracking-tight uppercase italic">
              {t("alerts.finalBets.betsTitle")}
            </h2>
            <span className="mb-4">
              {t("alerts.finalBets.finalTheme")}{" "}
              <span className="text-primary">{theme}</span>
            </span>

            <Card className="w-full mb-8 shadow-2xl border-2 border-zinc-200">
              <CardHeader>
                <p className="text-lg font-bold">
                  {t("alerts.finalBets.secretBets")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("alerts.finalBets.minMax")}
                </p>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {players.length > 0 ? (
                  players.map((player) => {
                    const isConfirmed = confirmedBets[player.id];

                    return (
                      <div
                        key={player.id}
                        className={`flex items-center justify-between gap-4 p-3 py-1 rounded-lg border transition-all ${
                          isConfirmed
                            ? "bg-secondary/50 border-green-200"
                            : "bg-secondary/20 border-transparent"
                        }`}
                      >
                        <div className="flex flex-col items-start">
                          <span className="font-bold text-lg flex items-center gap-2 text-left">
                            {player.name}
                            {isConfirmed && (
                              <Lock className="size-4 text-green-600" />
                            )}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {t("alerts.finalBets.balance")} {player.points}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {!isConfirmed ? (
                            <>
                              <div className="flex flex-col items-end gap-1">
                                <Input
                                  type="number"
                                  className="w-28 text-right text-lg"
                                  min={1}
                                  max={player.points}
                                  value={bets[player.id] || ""}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    setBets((prev) => ({
                                      ...prev,
                                      [player.id]: isNaN(val) ? 0 : val,
                                    }));
                                  }}
                                />
                              </div>

                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleAdd100(player)}
                                className="h-9"
                                title={t("alerts.finalBets.add100Title")}
                              >
                                +100
                              </Button>

                              <Button
                                size="icon"
                                onClick={() => confirmPlayerBet(player)}
                                className="bg-green-600 hover:bg-green-700 text-white ml-2"
                                title={t("alerts.finalBets.confirmTitle")}
                              >
                                <Check className="size-5" />
                              </Button>
                            </>
                          ) : (
                            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-md border border-green-100">
                              <span className="font-bold text-green-700">
                                {t("alerts.finalBets.betConfirmed")}
                              </span>
                              <Check className="size-5 text-green-600" />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-muted-foreground">
                    {t("alerts.finalBets.noPlayers")}
                  </p>
                )}
              </CardContent>
            </Card>

            <Button
              className="font-bold uppercase tracking-wider h-12 px-8 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleStartFinal}
              disabled={!players.every((p) => confirmedBets[p.id])}
            >
              {players.every((p) => confirmedBets[p.id])
                ? t("alerts.finalBets.openQuestions")
                : t("alerts.finalBets.waitingBets")}
            </Button>
            {devMode && (
              <Button
                onClick={() => setCurrentStep(4)}
                className="mt-4"
                variant={"outline"}
              >
                {t("alerts.finalBets.skipFinal")}
              </Button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
