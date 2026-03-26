// дизайн страницы был сгенерирован с помощью ИИ

import { useTranslation } from "react-i18next";
import questionStore from "@/stores/questionStore";
import { toast } from "sonner";
import { Accordion } from "@/components/ui/accordion";
import { SetsManager } from "@/components/questions/sets-manager";
import { NewThemeForm } from "@/components/questions/new-theme-form";
import { ThemeItem } from "@/components/questions/theme-item";
import type { Question, QuestionTheme } from "@/lib/types";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function Questions() {
    const { t } = useTranslation();

    const {
        themes,
        createTheme,
        updateTheme,
        deleteTheme,
        createQuestion,
        updateQuestion,
        deleteQuestion,
    } = questionStore();

    const handleCreateTheme = (theme: QuestionTheme) => {
        createTheme(theme);
        toast.success(t("questionsEditor.toastThemeCreated"));
    };

    const handleUpdateTheme = (themeId: number, theme: QuestionTheme) => {
        updateTheme(themeId, theme);
        toast.success(t("questionsEditor.toastThemeUpdated"));
    };

    const handleDeleteTheme = (themeId: number) => {
        deleteTheme(themeId);
        toast.success(t("questionsEditor.toastThemeDeleted"));
    };

    const handleCreateQuestion = (themeId: number, question: Question) => {
        createQuestion(themeId, question);
        toast.success(t("questionsEditor.toastQuestionAdded"));
    };

    const handleUpdateQuestion = (
        themeId: number,
        questionId: number,
        question: Question,
    ) => {
        updateQuestion(themeId, questionId, question);
        toast.success(t("questionsEditor.toastQuestionUpdated"));
    };

    const handleDeleteQuestion = (themeId: number, questionId: number) => {
        deleteQuestion(themeId, questionId);
        toast.success(t("questionsEditor.toastQuestionDeleted"));
    };

    return (
        <div className="space-y-8 pb-10 mt-4">
            <div className="flex items-center justify-between">
                <h1 className="text-4xl font-black text-primary tracking-tight uppercase italic">
                    {t("questionsEditor.title")}
                </h1>
                <Link to="/">
                    <Button variant="outline" className="gap-2">
                        <ArrowLeft className="size-4" />
                        {t("questionsEditor.home")}
                    </Button>
                </Link>
            </div>
            <SetsManager />

            <NewThemeForm onCreate={handleCreateTheme} />

            <div className="space-y-4">
                <h2 className="text-2xl font-bold px-1">
                    {t("questionsEditor.sectionTitle")}
                </h2>
                <Accordion type="multiple" className="w-full space-y-2">
                    {themes.map((theme) => (
                        <ThemeItem
                            key={theme.id}
                            theme={theme}
                            onUpdate={handleUpdateTheme}
                            onDelete={handleDeleteTheme}
                            onCreateQuestion={handleCreateQuestion}
                            onUpdateQuestion={handleUpdateQuestion}
                            onDeleteQuestion={handleDeleteQuestion}
                        />
                    ))}
                </Accordion>
                {themes.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed rounded-xl">
                        <p className="text-muted-foreground">
                            {t("questionsEditor.noThemes")}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
