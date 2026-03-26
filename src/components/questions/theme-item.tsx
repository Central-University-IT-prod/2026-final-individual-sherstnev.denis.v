import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocale } from "@/lib/use-locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Pencil, Trash2, Check, X } from "lucide-react";
import { NewQuestionForm } from "./new-question-form";
import { QuestionRow } from "./question-row";
import type { Question, QuestionTheme } from "@/lib/types";

interface ThemeItemProps {
  theme: QuestionTheme;
  onUpdate: (themeId: number, theme: QuestionTheme) => void;
  onDelete: (themeId: number) => void;
  onCreateQuestion: (themeId: number, q: Question) => void;
  onUpdateQuestion: (themeId: number, questionId: number, q: Question) => void;
  onDeleteQuestion: (themeId: number, questionId: number) => void;
}

export function ThemeItem({
  theme,
  onUpdate,
  onDelete,
  onCreateQuestion,
  onUpdateQuestion,
  onDeleteQuestion,
}: ThemeItemProps) {
  const { t } = useTranslation();
  const { isEn } = useLocale();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(theme.name);
  const [nameEn, setNameEn] = useState(theme.nameEn);

  const handleSave = () => {
    onUpdate(theme.id, { ...theme, name, nameEn });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setName(theme.name);
    setNameEn(theme.nameEn);
    setIsEditing(false);
  };

  return (
    <AccordionItem
      value={theme.id.toString()}
      className="border rounded-lg px-4 bg-card"
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 flex items-center min-w-0">
          <AccordionTrigger className="hover:no-underline py-4 flex-1">
            {isEditing ? (
              <div
                className="flex gap-2 items-center w-full pr-4"
                onClick={(e) => e.stopPropagation()}
              >
                <Input
                  className="h-8"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <Input
                  className="h-8"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                />
              </div>
            ) : (
              <div className="flex flex-col items-start truncate">
                <span className="text-lg font-semibold">
                  {isEn ? theme.nameEn : theme.name}
                </span>
                <span className="text-xs text-muted-foreground">
                  {isEn ? theme.name : theme.nameEn}
                </span>
              </div>
            )}
          </AccordionTrigger>
        </div>
        <div className="flex items-center gap-1 ml-2">
          {isEditing ? (
            <>
              <Button size="icon-sm" variant="ghost" onClick={handleSave}>
                <Check className="h-4 w-4 text-green-500" />
              </Button>
              <Button size="icon-sm" variant="ghost" onClick={handleCancel}>
                <X className="h-4 w-4 text-destructive" />
              </Button>
            </>
          ) : (
            <>
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={() => setIsEditing(true)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="icon-sm" variant="ghost">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      {t("questionsEditor.deleteThemeTitle")}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      {t("questionsEditor.deleteThemeDescription", {
                        name: theme.name,
                      })}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>
                      {t("questionsEditor.cancel")}
                    </AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      onClick={() => onDelete(theme.id)}
                    >
                      <Trash2 className="size-3.5" />
                      <span>{t("questionsEditor.delete")}</span>
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </div>
      </div>

      <AccordionContent className="pt-2 pb-6">
        <div className="space-y-6">
          <NewQuestionForm themeId={theme.id} onCreate={onCreateQuestion} />
          <div className="space-y-3">
            {theme.questions.length === 0 && (
              <p className="text-center py-4 text-muted-foreground text-xs italic">
                {t("questionsEditor.noQuestions")}
              </p>
            )}
            {theme.questions.map((q) => (
              <QuestionRow
                key={q.id}
                question={q}
                themeId={theme.id}
                onUpdate={onUpdateQuestion}
                onDelete={onDeleteQuestion}
              />
            ))}
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
