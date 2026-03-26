// этот алерт частично был сгенерировал с помощью ИИ

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { BanIcon, Trophy } from "lucide-react";
import { useTranslation } from "react-i18next";

export function NoFinalAlert({ onClose }: { onClose: () => void }) {
  const [visible, setVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    setVisible(true);
    setIsExiting(false);
  }, []);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      setVisible(false);
      setIsExiting(false);
      onClose();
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
                .no-final-scale-in { animation: scaleIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; top: 50%; left: 50%; }
                .no-final-scale-out { animation: scaleOut 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards; top: 50%; left: 50%; }
                .no-final-fade-in { animation: fadeInUp 0.4s ease-out forwards; animation-delay: 0.4s; opacity: 0; }
                .no-final-fade-out { animation: fadeOutDown 0.4s ease-in forwards; opacity: 1; }
            `}
      </style>

      <div className="fixed inset-0 z-30 bg-background" aria-hidden />

      <div
        className={`fixed z-50 flex flex-col items-center justify-center w-screen h-screen ${
          isExiting ? "no-final-scale-out" : "no-final-scale-in"
        }`}
        role="alert"
      >
        <div
          className={`flex flex-col items-center text-center max-w-md w-full px-8 ${
            isExiting ? "no-final-fade-out" : "no-final-fade-in"
          }`}
        >
          <div className="flex items-center justify-center mb-5 size-16 rounded-full bg-muted border-2 border-border">
            <BanIcon className="size-8 text-muted-foreground" />
          </div>

          <h2 className="text-4xl font-black mb-3 tracking-tight uppercase italic text-foreground">
            {t("alerts.noFinal.title")}
          </h2>

          <p className="text-muted-foreground mb-8 leading-relaxed">
            {t("alerts.noFinal.subtitle")}
          </p>

          <Button
            className="font-bold uppercase tracking-wider h-12 px-8 gap-2"
            onClick={handleClose}
          >
            <Trophy className="size-4" />
            {t("alerts.noFinal.toResults")}
          </Button>
        </div>
      </div>
    </>
  );
}
