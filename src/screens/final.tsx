// компонент (а именно экран с начислением баллов и ответами) был написан с небольшой помощью ии

import { useState } from "react";
import { FinalAlert } from "@/components/alerts/final-bets";
import useGameStore from "@/stores/gameStore";
import { Button } from "@/components/ui/button";
import Question from "@/screens/question";
import {
  CheckCircle2,
  Check,
  X,
  TrendingUp,
  TrendingDown,
  Trophy,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { checkAnswer } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { useLocale } from "@/lib/use-locale";

export default function FinalScreen() {
  const {
    currentPlayer,
    setCurrentPlayer,
    players,
    finalPlayers,
    finalTheme,
    finalAnswers,
    setCurrentStep,
    answerQuestion,
  } = useGameStore();
  const { t } = useTranslation();
  const { pick } = useLocale();

  const correctAnswer = pick(
    finalTheme?.questions[0].correctAnswer,
    finalTheme?.questions[0].correctAnswerEn,
  );
  const [showQuestion, setShowQuestion] = useState(false);
  const [bets, setBets] = useState<{ [playerId: number]: number }>({});
  const [remainingPlayers, setRemainingPlayers] = useState(finalPlayers);

  function onBetsSelected(bets: { [playerId: number]: number }) {
    setBets(bets);
    setCurrentPlayer(remainingPlayers[0].id);
  }

  if (showQuestion && finalTheme && currentPlayer) {
    return (
      <>
        <header className="text-4xl font-black text-primary tracking-tight uppercase italic mt-7">
          {t("final.title")}
        </header>

        <Question
          question={finalTheme.questions[0]}
          chosedPlayer={currentPlayer}
          isFinal={true}
          onQuestionClose={() => {
            setShowQuestion(false);
            const rem = remainingPlayers.filter(
              (pl) => pl.id !== currentPlayer,
            );
            setRemainingPlayers(rem);

            if (rem.length > 0) {
              setCurrentPlayer(rem[0].id);
            } else {
              finalPlayers.forEach((pl) => {
                answerQuestion(
                  pl.id,
                  finalTheme.questions[0],
                  finalAnswers[pl.id] || "",
                  true,
                  bets[pl.id],
                );
              });

              setCurrentPlayer(null);
            }
          }}
        />
      </>
    );
  }

  if (Object.keys(bets).length === 0) {
    return (
      <FinalAlert
        onBetsSelected={onBetsSelected}
        theme={pick(
          finalTheme?.name ?? t("alerts.finalBets.theme"),
          finalTheme?.nameEn ?? t("alerts.finalBets.theme"),
        )}
      />
    );
  }

  if (remainingPlayers.length > 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 gap-6">
        <h2 className="text-4xl font-black text-primary tracking-tight uppercase italic">
          {t("final.finaleTitle")}
        </h2>
        <div className="text-center space-y-2">
          <p className="text-lg uppercase font-medium tracking-wide">
            {t("final.playing")}{" "}
            <span className="text-primary font-bold">
              {remainingPlayers[0].name}
            </span>
          </p>
          <p className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
            {t("final.othersNoLook")}
          </p>
        </div>
        <Button
          size="lg"
          className="font-bold uppercase tracking-wider h-12 px-8 shadow-primary/20"
          onClick={() => setShowQuestion(true)}
        >
          <Check className="size-6" />
          <span>{t("final.readyToPlay")}</span>
        </Button>
      </div>
    );
  }

  return (
    <Card className="w-full max-w-5xl mx-auto shadow-xl bg-background/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-center text-xl font-bold flex items-center justify-center gap-2">
          <CheckCircle2 className="size-8 text-primary" />
          <span className="text-3xl font-black text-primary tracking-tight uppercase italic">
            {t("final.completed")}
          </span>
        </CardTitle>
      </CardHeader>

      <CardContent className="p-4 pt-0 space-y-4">
        <div className="rounded-lg p-3 flex items-center justify-center gap-3">
          <span className="text-lg">{t("final.correctAnswer")}</span>
          <span className="text-lg font-bold text-primary uppercase">
            {correctAnswer}
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          {Object.keys(finalAnswers).map((key) => {
            const playerId = Number(key);
            const player = players.find((pl) => pl.id === playerId);
            const answer = finalAnswers[playerId];
            const bet = bets[playerId] || 0;
            const isCorrect =
              checkAnswer(
                answer,
                finalTheme?.questions[0].correctAnswer ?? "",
                finalTheme?.questions[0].aliases,
              ) ||
              checkAnswer(
                answer,
                finalTheme?.questions[0].correctAnswerEn ?? "",
                finalTheme?.questions[0].aliasesEn,
              );

            return (
              <div
                key={key}
                className={`flex flex-col flex-1 basis-[calc(33.333%-8px)] max-w-[calc(50%-6px)] p-4 rounded-2xl border transition-all duration-300 ${
                  isCorrect
                    ? "bg-green-50/80 border-green-200 dark:bg-green-500/10 dark:border-green-500/30 dark:shadow-[0_0_20px_-10px_rgba(34,197,94,0.3)]"
                    : "bg-red-50/80 border-red-200 dark:bg-red-500/10 dark:border-red-500/30 dark:shadow-[0_0_20px_-10px_rgba(239,68,68,0.3)]"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black shadow-sm ${
                        isCorrect
                          ? "bg-green-500 text-white"
                          : "bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {player?.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-bold tracking-tight text-zinc-800 dark:text-zinc-100 truncate max-w-30">
                      {player?.name}
                    </span>
                  </div>
                  <div
                    className={`flex items-center font-black text-sm px-2.5 py-1 rounded-lg ${
                      isCorrect
                        ? "text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-400/10"
                        : "text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-400/10"
                    }`}
                  >
                    {isCorrect ? (
                      <TrendingUp className="w-3.5 h-3.5 mr-1" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5 mr-1" />
                    )}
                    <span className="tabular-nums">
                      {isCorrect ? `+${bet}` : `-${bet}`}
                    </span>
                  </div>
                </div>

                <div className="bg-white/60 dark:bg-zinc-950/40 p-3 rounded-xl border border-black/5 dark:border-white/5 flex items-center justify-between gap-3 group">
                  <p className="text-xs italic text-zinc-600 dark:text-zinc-400 truncate flex-1 leading-relaxed">
                    "{answer}"
                  </p>
                  <div
                    className={`shrink-0 p-1 rounded-full ${isCorrect ? "bg-green-500/10 dark:bg-green-500/20" : "bg-red-500/10 dark:bg-red-500/20"}`}
                  >
                    {isCorrect ? (
                      <Check className="w-3.5 h-3.5 text-green-600 dark:text-green-500" />
                    ) : (
                      <X className="w-3.5 h-3.5 text-red-600 dark:text-red-500" />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2 flex justify-center">
          <Button
            className="font-bold uppercase tracking-wider h-12 px-8 flex items-center gap-2"
            onClick={() => setCurrentStep(4)}
          >
            <Trophy />
            <span>{t("final.toResults")}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
