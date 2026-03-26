import { useTranslation } from "react-i18next";

interface RoundHeaderProps {
  currentStep: number;
}

export function RoundHeader({ currentStep }: RoundHeaderProps) {
  const { t } = useTranslation();

  return (
    <header className="text-4xl font-black text-primary tracking-tight uppercase italic mb-2 mt-7">
      {currentStep === 1
        ? t("round.first")
        : currentStep === 2
          ? t("round.second")
          : t("round.final")}{" "}
      {t("round.round")}
    </header>
  );
}
