// этот алерт частично был сгенерировал с помощью ИИ

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { CircleX, CircleCheck } from "lucide-react";
import type { Question } from "@/lib/types";
import useGameStore from "@/stores/gameStore";
import { useTranslation } from "react-i18next";

export function AnswerAlert({
  question,
  isCorrect,
  correctAnswer,
  onClose,
  sessionAnswers = {},
}: {
  question: Question;
  isCorrect: boolean;
  correctAnswer: string;
  onClose?: () => void;
  sessionAnswers?: {
    [playerId: number]: boolean;
  };
}) {
  const { players } = useGameStore();
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    setVisible(true);
    setIsExiting(false);
    const timer = setTimeout(() => handleClose(), 4000);
    return () => clearTimeout(timer);
  }, [isCorrect, correctAnswer]);

  const handleClose = () => {
    setIsExiting(true);
    if (onClose) {
      onClose();
    }
    setTimeout(() => {
      setVisible(false);
      setIsExiting(false);
    }, 500);
  };

  if (!visible && !isExiting) return null;

  return (
    <>
      <style>
        {`
                @keyframes scaleIn {
                    0% {
                        transform: translate(-50%, -50%) scale(0.9);
                        opacity: 0;
                        border-radius: 100%;
                    }
                    100% {
                        transform: translate(-50%, -50%) scale(1);
                        opacity: 1;
                        border-radius: 0;
                    }
                }

                @keyframes scaleOut {
                    0% {
                        transform: translate(-50%, -50%) scale(1);
                        opacity: 1;
                        border-radius: 0;
                    }
                    100% {
                        transform: translate(-50%, -50%) scale(0.9);
                        opacity: 0;
                        border-radius: 100%;
                    }
                }

                @keyframes fadeInUp {
                    0% {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes fadeOutDown {
                    0% {
                        opacity: 1;
                        transform: translateY(0);
                    }
                    100% {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                }

                .animate-scale-in {
                    animation: scaleIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                    top: 50%;
                    left: 50%;
                }

                .animate-scale-out {
                    animation: scaleOut 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                    top: 50%;
                    left: 50%;
                }

                .animate-fade-in-up {
                    animation: fadeInUp 0.4s ease-out forwards;
                    animation-delay: 0.4s;
                    opacity: 0;
                }

                .animate-fade-out-down {
                    animation: fadeOutDown 0.4s ease-in forwards;
                    opacity: 1;
                }
                `}
      </style>

      <div
        className={`fixed z-40 flex flex-col items-center justify-center w-screen h-screen ${
          isExiting ? "animate-scale-out" : "animate-scale-in"
        } bg-background`}
        role="alert"
      >
        <div
          className={`relative flex flex-col items-center text-center max-w-2xl px-8 ${
            isExiting ? "animate-fade-out-down" : "animate-fade-in-up"
          }`}
        >
          <div
            className={`mb-8 ${isCorrect ? "text-primary" : "text-rose-500"}`}
          >
            {isCorrect ? (
              <CircleCheck className="size-16" />
            ) : (
              <CircleX className="size-16" />
            )}
          </div>

          <h2
            className={`text-5xl font-black mb-4 text-primary tracking-tight uppercase italic ${
              isCorrect ? "text-primary" : "text-rose-900"
            }`}
          >
            {isCorrect
              ? t("alerts.answer.correct")
              : t("alerts.answer.incorrect")}
          </h2>

          <div
            className={`w-full p-6 rounded-xl mb-4 border-2 ${
              isCorrect
                ? "bg-white border-emerald-200 shadow-emerald-100"
                : "bg-white border-rose-200 shadow-rose-100"
            }`}
          >
            <p className="text-sm text-gray-500 font-medium">
              {t("alerts.answer.correctAnswer")}
            </p>
            <p className="text-2xl font-semibold text-gray-900">
              {correctAnswer}
            </p>
          </div>

          <div className="flex items-center gap-2 mb-4">
            {Object.entries(sessionAnswers).map(
              ([playerId, isPlayerCorrect]) => {
                const player = players.find((p) => p.id === Number(playerId));
                return (
                  <div
                    key={playerId}
                    className={`flex items-center justify-between p-3 rounded-lg border-2 transition-all animate-fade-in-up ${
                      isPlayerCorrect
                        ? "bg-emerald-50 border-emerald-100"
                        : "bg-rose-50 border-rose-100"
                    }`}
                  >
                    <span className="font-medium text-gray-700 mr-3">
                      {player?.name || t("alerts.answer.player")}
                    </span>
                    <span
                      className={`font-medium text-lg ${
                        isPlayerCorrect ? "text-primary" : "text-rose-600"
                      }`}
                    >
                      {isPlayerCorrect
                        ? `+${question.cost}`
                        : `-${question.cost}`}
                    </span>
                  </div>
                );
              },
            )}
          </div>

          <Button
            className={`text-lg px-8 py-6 rounded-lg font-semibold transition-all active:scale-95 ${
              isCorrect
                ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                : "bg-rose-500 hover:bg-rose-600 text-white"
            }`}
            onClick={handleClose}
          >
            {t("alerts.answer.continue")}
          </Button>
        </div>
      </div>
    </>
  );
}
