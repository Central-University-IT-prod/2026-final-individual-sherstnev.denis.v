// round screen был отрефакторен с помощью ИИ, так как он был очень большой

import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { type Question, type QuestionTheme } from "@/lib/types";
import QuestionCard from "@/screens/question";
import useGameStore from "@/stores/gameStore";
import { RoundEnd } from "@/components/alerts/round-end";
import { NoFinalAlert } from "@/components/alerts/no-final";
import { RoundHeader } from "./components/RoundHeader";
import { ActiveQuestionHeader } from "./components/ActiveQuestionHeader";
import { QuestionTable } from "./components/QuestionTable";
import { DevControls } from "./components/DevControls";
import { useKeyboardNavigation } from "./hooks/useKeyboardNavigation";

export default function RoundScreen() {
  const { t } = useTranslation();
  const {
    firstRoundThemes,
    secondRoundThemes,
    answeredQuestions,
    currentPlayer,
    players,
    setCurrentPlayer,
    clearAnsweredPlayers,
    currentStep,
    setCurrentStep,
    devMode,
    setFinalPlayers,
    markQuestionAnswered,
    setCurrentQuestion,
    currentQuestion: storedCurrentQuestion,
    specials,
  } = useGameStore();

  const themes = currentStep === 1 ? firstRoundThemes : secondRoundThemes;

  const [currentQuestion, setLocalCurrentQuestion] = useState<Question | null>(
    null,
  );
  const [lastChooser, setLastChooser] = useState<number | null>(null);
  const [showNoFinalAlert, setShowNoFinalAlert] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<QuestionTheme | null>(null);
  const [isTableVisible, setIsTableVisible] = useState(true);
  const [isWhitening, setIsWhitening] = useState(false);

  const someAnswered = useMemo(() => {
    return themes.some((th) =>
      th.questions.some((q) => answeredQuestions.includes(q.id)),
    );
  }, [answeredQuestions, themes]);

  const handleQuestionClick = (question: Question, theme: QuestionTheme) => {
    const chooser = currentPlayer;
    setLastChooser(chooser ?? null);
    if (!specials[question.id ?? 0]) {
      setCurrentPlayer(null);
    }
    clearAnsweredPlayers();
    setIsWhitening(true);
    setTimeout(() => {
      setIsTableVisible(false);
      setLocalCurrentQuestion(question);
      setCurrentQuestion(question);
      setCurrentTheme(theme);
      setIsWhitening(false);
    }, 200);
  };

  const { arrowSelectedQuestion } = useKeyboardNavigation({
    themes,
    answeredQuestions,
    currentQuestion,
    onQuestionSelect: handleQuestionClick,
  });

  const handleQuestionClose = () => {
    setLocalCurrentQuestion(null);
    setCurrentQuestion(null);
    setCurrentTheme(null);
    setTimeout(() => {
      setIsTableVisible(true);
      setLastChooser(null);
    }, 100);
  };

  useEffect(() => {
    if (storedCurrentQuestion) {
      setLocalCurrentQuestion(storedCurrentQuestion);
    }
  }, [storedCurrentQuestion]);

  const nextRound = () => {
    if (currentStep <= 2) {
      if (currentStep === 1) {
        const playerWithMinPoints = players.reduce((prev, curr) =>
          prev.points < curr.points ? prev : curr,
        );
        setCurrentPlayer(playerWithMinPoints.id);
      } else {
        const remainingPlayers = players.filter((pl) => pl.points > 0);
        if (remainingPlayers.length <= 1) {
          setShowNoFinalAlert(true);
          return;
        }
        setFinalPlayers(remainingPlayers);
      }
      setCurrentStep(currentStep + 1);
    }
  };

  const toResults = () => {
    if (
      devMode &&
      !themes.every((th) =>
        th.questions.every((q) => answeredQuestions.includes(q.id)),
      )
    ) {
      themes.forEach((th) => {
        th.questions.forEach((q) => {
          markQuestionAnswered(q.id);
        });
      });
    }
  };

  return (
    <>
      {showNoFinalAlert && (
        <NoFinalAlert
          onClose={() => {
            setCurrentStep(4);
            setShowNoFinalAlert(false);
          }}
        />
      )}
      <div className="flex flex-col w-full">
        <div
          className={`fixed inset-0 bg-background transition-opacity duration-200 pointer-events-none z-40 ${isWhitening ? "opacity-100" : "opacity-0"}`}
        />

        <RoundHeader currentStep={currentStep} />

        {currentQuestion ? (
          <>
            <ActiveQuestionHeader
              currentQuestion={currentQuestion}
              currentTheme={currentTheme}
              specials={specials}
            />
            <QuestionCard
              key={currentQuestion.id}
              question={currentQuestion}
              chosedPlayer={lastChooser ?? 1}
              onQuestionClose={handleQuestionClose}
              onUpdateQuestion={(q: Question) => {
                setLocalCurrentQuestion(q);
                setCurrentQuestion(q);
              }}
            />
          </>
        ) : themes.every((th) =>
            th.questions.every((q) => answeredQuestions.includes(q.id)),
          ) ? (
          <RoundEnd onContinue={nextRound} />
        ) : (
          <div
            className={`transition-opacity duration-300 ${isTableVisible ? "opacity-100" : "opacity-0"}`}
          >
            <span
              className={`text-lg ${!players.find((p) => p.id === currentPlayer) ? "opacity-0" : "opacity-100"}`}
            >
              {t("round.player")}{" "}
              <span className="text-primary">
                {players.find((p) => p.id === currentPlayer)?.name || 1}
              </span>
              , {t("round.chooseQuestion")}
            </span>

            <QuestionTable
              themes={themes}
              answeredQuestions={answeredQuestions}
              arrowSelectedQuestion={arrowSelectedQuestion}
              specials={specials}
              devMode={devMode}
              someAnswered={someAnswered}
              onQuestionClick={handleQuestionClick}
            />

            <DevControls devMode={devMode} toResults={toResults} />
          </div>
        )}
      </div>
    </>
  );
}
