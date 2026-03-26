import { useTranslation } from "react-i18next";
import { useLocale } from "@/lib/use-locale";
import { type Question, type QuestionTheme, type SpecialData } from "@/lib/types";

interface ActiveQuestionHeaderProps {
  currentQuestion: Question;
  currentTheme: QuestionTheme | null;
  specials: { [questionId: number]: SpecialData };
}

export function ActiveQuestionHeader({
  currentQuestion,
  currentTheme,
  specials,
}: ActiveQuestionHeaderProps) {
  const { t } = useTranslation();
  const { pick } = useLocale();

  const special = specials[currentQuestion.id];

  return (
    <span className="mb-10 uppercase text-black/50">
      {special
        ? `${special.type === "cat" ? t("round.catInBag") : t("round.auction")} ${t("round.for")} ${currentQuestion.cost}`
        : currentTheme
          ? `${pick(currentTheme.name, currentTheme.nameEn)} ${t("round.for")} ${currentQuestion.cost}`
          : ""}
    </span>
  );
}
