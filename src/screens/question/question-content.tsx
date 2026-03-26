import { type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { Send, Keyboard } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Player } from "@/lib/types";

interface QuestionContentProps {
    questionText: string;
    devMode: boolean;
    correctAnswer: string;
    answer: string;
    setAnswer: (v: string) => void;
    currentPlayer: number | null;
    activePlayer: Player | undefined;
    isClosing: boolean;
    inputRef: RefObject<HTMLInputElement | null>;
    onSubmit: () => void;
    hasSpecialData: boolean;
}

export function QuestionContent({
    questionText,
    devMode,
    correctAnswer,
    answer,
    setAnswer,
    currentPlayer,
    activePlayer,
    isClosing,
    inputRef,
    onSubmit,
    hasSpecialData,
}: QuestionContentProps) {
    const { t } = useTranslation();

    return (
        <div
            className={`flex flex-col gap-6 transition-opacity duration-300 ${isClosing ? "opacity-0" : "opacity-100"} max-w-2/3 flex-1`}
        >
            <div className="relative">
                <p className="text-2xl font-semibold leading-snug tracking-tight">
                    {questionText}
                </p>
                {devMode && (
                    <p className="mt-2 text-sm font-medium text-primary/70">
                        {t("question.devAnswer")} {correctAnswer}
                    </p>
                )}
            </div>

            <div className="flex items-center gap-3">
                <Input
                    ref={inputRef}
                    className="max-w-sm h-11 px-4 text-base"
                    placeholder={t("question.answerPlaceholder")}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    disabled={!currentPlayer}
                />
                {currentPlayer && (
                    <Button
                        className="h-11 px-5 gap-2 font-semibold"
                        onClick={onSubmit}
                    >
                        <Send className="size-4" />
                        {t("question.submit")}
                    </Button>
                )}
            </div>
            <div className="flex flex-col gap-1 min-h-8 mt-5">
                {currentPlayer ? (
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                            {t("question.answering")}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-semibold bg-primary/10 text-primary border border-primary/20">
                            {activePlayer?.name}
                        </span>
                    </div>
                ) : (
                    !hasSpecialData && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Keyboard className="size-4 shrink-0" />
                            <span>{t("question.pressKey")}</span>
                        </div>
                    )
                )}
            </div>
        </div>
    );
}
