// этот алерт частично был сгенерировал с помощью ИИ

import { useEffect, useState } from "react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import useGameStore from "@/stores/gameStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Timer } from "@/components/timer";
import { type Question } from "@/lib/types";
import { Check, Gavel, Crown } from "lucide-react";
import { useTranslation } from "react-i18next";

export function AuctionAlert({
  question,
  onClose,
  onBetSelected,
  onQuestionClose,
}: {
  question: Question;
  onClose?: () => void;
  onBetSelected: (bet: number) => void;
  onQuestionClose?: () => void;
}) {
  const { currentPlayer, players, markQuestionAnswered, setCurrentPlayer } =
    useGameStore();
  const { t } = useTranslation();

  const getInitialLeader = () => {
    const current = players.find((p) => p.id === currentPlayer);
    if (current && current.points >= question.cost) return current.id;
    const firstCapable = players.find((p) => p.points >= question.cost);
    return firstCapable ? firstCapable.id : null;
  };

  const [betPlayer, setBetPlayer] = useState<number | null>(getInitialLeader());
  const [bet, setBet] = useState<number>(question.cost);
  const [isAllIn, setIsAllIn] = useState(false);
  const [viewState, setViewState] = useState<"bidding" | "winner">("bidding");
  const [inputBets, setInputBets] = useState<{ [playerId: number]: number }>(
    {},
  );
  const [visible, setVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    setVisible(true);
    setIsExiting(false);
    players.forEach((player) => {
      setInputBets((prev) => ({
        ...prev,
        [player.id]: question.cost + 100,
      }));
    });
  }, []);

  const finishAuction = () => {
    if (betPlayer === null) {
      handleClose();
      return;
    }
    setViewState("winner");
    setTimeout(() => {
      handleClose();
    }, 2500);
  };

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      setVisible(false);
      setIsExiting(false);
      if (
        !players.some((p) => p.points >= question.cost) ||
        betPlayer === null
      ) {
        markQuestionAnswered(question.id);
        onQuestionClose?.();
      } else {
        onBetSelected(bet);
        setCurrentPlayer(betPlayer);
      }
      if (onClose) onClose();
    }, 500);
  };

  const handleAllIn = (playerId: number, playerPoints: number) => {
    if (isAllIn && playerPoints <= bet) {
      toast.error(t("alerts.auction.allInCounterError"));
      return;
    }
    if (playerPoints < question.cost) {
      toast.error(t("alerts.auction.notEnoughPoints"));
      return;
    }
    setBetPlayer(playerId);
    setBet(playerPoints);
    setIsAllIn(true);
  };

  const handlePlaceBet = (playerId: number, playerPoints: number) => {
    const amount = inputBets[playerId];
    if (!amount || amount === 0) {
      toast.error(t("alerts.auction.notEnoughPoints"));
      return;
    }
    if (amount > playerPoints) {
      toast.error(t("alerts.auction.betTooHigh"));
      return;
    }
    if (amount <= bet) {
      toast.error(t("alerts.auction.betTooLow"));
      return;
    }
    if (isAllIn) {
      toast.error(t("alerts.auction.allInOnly"));
      return;
    }
    setBetPlayer(playerId);
    setBet(amount);
  };

  if (!visible && !isExiting) return null;

  const winningPlayer = players.find((p) => p.id === betPlayer);

  return (
    <>
      <div className="fixed inset-0 z-30 bg-background" />

      <div
        className={`fixed z-40 flex flex-col items-center justify-center w-screen h-screen ${
          isExiting ? "animate-crazy-spin-out" : "animate-crazy-spin-auction"
        }`}
      >
        <div
          className={`relative flex flex-col items-center w-full max-w-5xl px-4 mt-15 ${
            isExiting ? "animate-bounce-out" : "animate-bounce-in-auction"
          }`}
        >
          <div className="flex flex-col items-center mb-4 text-center">
            <div className="flex items-center gap-3">
              <Gavel className="size-8 text-primary" />
              <h2 className="text-4xl font-black text-primary tracking-tight uppercase italic">
                {t("alerts.auction.title")}
              </h2>
              <Gavel className="size-8 text-primary scale-x-[-1]" />
            </div>
          </div>

          {viewState === "bidding" &&
            players.some((p) => p.points >= question.cost) && (
              <div className="mb-4">
                <Timer
                  start={true}
                  pause={false}
                  duration={65}
                  onTimerEnds={finishAuction}
                />
              </div>
            )}

          {viewState === "winner" ? (
            <Card className="w-full max-w-sm shadow-2xl border-primary/50 bg-card">
              <CardContent className="flex flex-col items-center py-6 gap-4">
                <Crown className="size-16 text-primary animate-bounce" />
                <div className="text-center">
                  <h3 className="text-xl font-semibold text-muted-foreground">
                    {t("alerts.auction.answering")}
                  </h3>
                  <div className="text-3xl font-black text-primary">
                    {winningPlayer?.name}
                  </div>
                </div>
                <div className="bg-secondary/50 px-6 py-2 rounded-lg border border-border font-bold text-2xl">
                  {bet}
                </div>
              </CardContent>
            </Card>
          ) : players.some((p) => p.points >= question.cost) ? (
            <div className="w-full">
              <div className="flex flex-wrap justify-center gap-3">
                {players.map((player) => {
                  const isLeader = player.id === betPlayer;
                  return (
                    <Card
                      key={player.id}
                      className={`w-55 transition-all ${
                        isLeader ? "leader-pulse bg-secondary/20" : "opacity-90"
                      }`}
                    >
                      <CardHeader className="p-3 text-center space-y-0">
                        <div
                          className={`text-lg font-bold truncate ${isLeader ? "text-primary" : ""}`}
                        >
                          {player.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {t("alerts.auction.points")} {player.points}
                        </div>
                      </CardHeader>
                      <CardContent className="p-3 pt-0 flex flex-col gap-2">
                        {isLeader ? (
                          <div className="py-4 flex flex-col items-center justify-center">
                            <span className="text-xs uppercase text-primary font-bold tracking-widest">
                              {t("alerts.auction.leader")}
                            </span>
                            <span className="text-3xl font-black">{bet}</span>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="flex gap-1">
                              <Input
                                type="number"
                                className="h-8 text-sm"
                                value={inputBets[player.id] || ""}
                                onChange={(e) =>
                                  setInputBets((prev) => ({
                                    ...prev,
                                    [player.id]: parseInt(e.target.value) || 0,
                                  }))
                                }
                              />
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8"
                                onClick={() =>
                                  setInputBets((prev) => ({
                                    ...prev,
                                    [player.id]: (prev[player.id] || bet) + 100,
                                  }))
                                }
                              >
                                +100
                              </Button>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                className="flex-1 h-8 text-xs"
                                size="sm"
                                onClick={() =>
                                  handlePlaceBet(player.id, player.points)
                                }
                              >
                                {t("alerts.auction.placeBet")}
                              </Button>
                              <Button
                                variant="destructive"
                                className="flex-1 h-8 text-xs"
                                size="sm"
                                onClick={() =>
                                  handleAllIn(player.id, player.points)
                                }
                              >
                                {t("alerts.auction.allIn")}
                              </Button>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
              <div className="flex justify-center mt-6">
                <Button size="lg" className="font-bold" onClick={finishAuction}>
                  <Check className="mr-2 h-5 w-5" />
                  {t("alerts.auction.betsReady")}
                </Button>
              </div>
            </div>
          ) : (
            <Card className="w-full max-w-sm text-center">
              <CardHeader className="text-lg">
                {t("alerts.auction.notEnough")}
              </CardHeader>
              <CardContent>
                <Button onClick={handleClose}>
                  {t("alerts.auction.skip")}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
