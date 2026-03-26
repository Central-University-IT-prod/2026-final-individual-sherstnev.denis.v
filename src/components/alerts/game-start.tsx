// этот алерт частично был сгенерировал с помощью ИИ

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export function GameStartAlert({ onDone }: { onDone: () => void }) {
  const [isExiting, setIsExiting] = useState(false);
  const [showSub, setShowSub] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    const subTimer = setTimeout(() => setShowSub(true), 600);
    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, 2200);
    const doneTimer = setTimeout(() => {
      onDone();
    }, 2700);

    return () => {
      clearTimeout(subTimer);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  return (
    <>
      <style>{`
                @keyframes scaleIn {
                    0% { transform: translate(-50%, -50%) scale(0.9); opacity: 0; border-radius: 100%; }
                    100% { transform: translate(-50%, -50%) scale(1); opacity: 1; border-radius: 0; }
                }
                @keyframes scaleOut {
                    0% { transform: translate(-50%, -50%) scale(1); opacity: 1; border-radius: 0; }
                    100% { transform: translate(-50%, -50%) scale(0.9); opacity: 0; border-radius: 100%; }
                }
                @keyframes titleReveal {
                    0% { opacity: 0; transform: scale(1.15) skewX(-4deg); letter-spacing: 0.3em; }
                    60% { opacity: 1; transform: scale(1) skewX(-4deg); letter-spacing: 0.02em; }
                    100% { opacity: 1; transform: scale(1) skewX(-4deg); letter-spacing: 0.02em; }
                }
                @keyframes subReveal {
                    0% { opacity: 0; transform: translateY(10px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                @keyframes lineDraw {
                    0% { width: 0; }
                    100% { width: 100%; }
                }
                .gs-scale-in { animation: scaleIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; top: 50%; left: 50%; }
                .gs-scale-out { animation: scaleOut 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards; top: 50%; left: 50%; }
                .gs-title { animation: titleReveal 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
                .gs-sub { animation: subReveal 0.4s ease-out forwards; }
                .gs-line { animation: lineDraw 0.6s 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; width: 0; }
            `}</style>

      <div className="fixed inset-0 z-30 bg-background" aria-hidden />

      <div
        className={`fixed z-40 flex items-center justify-center w-screen h-screen ${
          isExiting ? "gs-scale-out" : "gs-scale-in"
        }`}
      >
        <div className="flex flex-col items-center gap-4 select-none">
          <h1 className="gs-title text-8xl font-black uppercase italic text-primary tracking-tight leading-none">
            {t("alerts.gameStart.title")}
          </h1>

          <div className="gs-line h-0.5 bg-primary/30 rounded-full" />

          <p
            className={`gs-sub text-muted-foreground text-sm uppercase tracking-widest font-medium transition-opacity ${showSub ? "opacity-100" : "opacity-0"}`}
          >
            {t("alerts.gameStart.subtitle")}
          </p>
        </div>
      </div>
    </>
  );
}
