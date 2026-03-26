// этот алерт частично был сгенерировал с помощью ИИ
// я уточнял, по правилам своей игры котов можно отдавать даже игроку, у которого баланс <= 0, поэтому я не стал делать крайний случай, когда у всех нули и некому отдать. отдать можно любому кроме себя.

import { useEffect, useState } from "react";
import { Players } from "@/components/players";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import useGameStore from "@/stores/gameStore";
import catInJar from "@/assets/banka.webp";

export function CatInBagAlert({
  theme,
  onClose,
  onBetSelected,
}: {
  theme: string;
  onClose?: () => void;
  onBetSelected?: (bet: number) => void;
}) {
  const { currentPlayer, players, setCurrentPlayer, currentStep } =
    useGameStore();
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [playerSelected, setPlayerSelected] = useState(false);

  useEffect(() => {
    setVisible(true);
    setIsExiting(false);
  }, []);

  function catSelected(playerId: number) {
    setCurrentPlayer(playerId);
    setPlayerSelected(true);
  }

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      setVisible(false);
      setIsExiting(false);
      if (onClose) {
        onClose();
      }
    }, 500);
  };

  if (!visible && !isExiting) return null;

  return (
    <>
      <div className="fixed inset-0 z-30 bg-background" aria-hidden />

      <div
        className={`fixed z-40 flex flex-col items-center justify-center w-screen h-screen ${
          isExiting ? "animate-crazy-spin-out" : "animate-crazy-spin"
        }`}
        role="alert"
      >
        <div
          className={`relative flex flex-col items-center text-center max-w-2xl px-8 ${
            isExiting ? "animate-bounce-out" : "animate-bounce-in"
          }`}
        >
          <div className="mb-8 animate-wiggle">
            <img
              src={catInJar}
              alt={t("alerts.catInBag.title")}
              className="h-48 rounded-xl"
            />
          </div>

          <h2 className="text-6xl font-black text-primary tracking-tight uppercase italic">
            {t("alerts.catInBag.title")}
          </h2>

          <p className="text-xl text-primary mb-8 font-medium">
            {t("alerts.catInBag.subtitle")} {theme}
          </p>

          <Card className="w-full text-lg">
            <CardHeader>
              {t("alerts.catInBag.playerPrompt", {
                name: players.find((p) => p.id === currentPlayer)?.name,
              })}{" "}
              {playerSelected
                ? t("alerts.catInBag.chooseBet")
                : t("alerts.catInBag.choosePlayer")}
            </CardHeader>
            <CardContent>
              {playerSelected ? (
                <div className="flex gap-5 justify-center">
                  <Button
                    className="font-mono text-2xl p-5 border-2 hover:border-primary"
                    variant="outline"
                    onClick={() => {
                      if (onBetSelected)
                        onBetSelected(currentStep == 1 ? 100 : 200);
                      handleClose();
                    }}
                  >
                    {currentStep == 1 ? 100 : 200}
                  </Button>
                  <Button
                    className="font-mono text-2xl p-5 border-2 hover:border-primary"
                    variant="outline"
                    onClick={() => {
                      if (onBetSelected)
                        onBetSelected(currentStep == 1 ? 500 : 1000);
                      handleClose();
                    }}
                  >
                    {currentStep == 1 ? 500 : 1000}
                  </Button>
                </div>
              ) : (
                <Players variant="cat" catSelected={catSelected} />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
