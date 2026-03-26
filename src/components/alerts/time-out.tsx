// этот алерт частично был сгенерировал с помощью ИИ

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AlarmClock } from "lucide-react";
import { useTranslation } from "react-i18next";

export function TimeOutAlert({
  correctAnswer,
  onClose,
}: {
  correctAnswer?: string;
  onClose?: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    setVisible(true);
    setIsExiting(false);
  }, []);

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
          .animate-scale-in {
            animation: scaleIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
            top: 50%; left: 50%;
          }
          .animate-scale-out {
            animation: scaleOut 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
            top: 50%; left: 50%;
          }
          .animate-fade-in-up {
            animation: fadeInUp 0.4s ease-out forwards;
            animation-delay: 0.3s;
            opacity: 0;
          }
          .animate-fade-out-down {
            animation: fadeOutDown 0.4s ease-in forwards;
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
          <div className="mb-8 text-amber-500 relative">
            <div className="absolute inset-0 blur-2xl opacity-20 bg-amber-500 rounded-full animate-pulse"></div>
            <AlarmClock className="size-20 relative z-10" />
          </div>

          <h2 className="text-5xl font-bold mb-4 text-amber-900">
            {t("alerts.timeout.title")}
          </h2>

          <p className="text-xl text-amber-800/70 mb-8 font-medium">
            {t("alerts.timeout.subtitle")}
          </p>

          {correctAnswer && (
            <div className="w-full p-6 rounded-2xl mb-10 border-2 bg-white border-amber-200 shadow-xl shadow-amber-100/50">
              <p className="text-xs uppercase tracking-widest text-amber-600 mb-2 font-bold">
                {t("alerts.timeout.correctAnswer")}
              </p>
              <p className="text-3xl font-bold text-gray-800">
                {correctAnswer}
              </p>
            </div>
          )}

          <Button
            className="text-lg px-10 py-7 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 shadow-xl bg-amber-500 hover:bg-amber-600 text-white border-none"
            onClick={handleClose}
          >
            {t("alerts.timeout.next")}
          </Button>
        </div>
      </div>
    </>
  );
}
