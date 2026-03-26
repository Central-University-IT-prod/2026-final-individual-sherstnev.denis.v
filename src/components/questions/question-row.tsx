import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocale } from "@/lib/use-locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { AliasesInput } from "./aliases-input";
import type { Question } from "@/lib/types";
import { parseAliases, COST_OPTIONS } from "./utils";

interface QuestionRowProps {
  question: Question;
  themeId: number;
  onUpdate: (themeId: number, questionId: number, q: Question) => void;
  onDelete: (themeId: number, questionId: number) => void;
}

export function QuestionRow({
  question,
  themeId,
  onUpdate,
  onDelete,
}: QuestionRowProps) {
  const { t } = useTranslation();
  const { isEn } = useLocale();

  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(question.text);
  const [textEn, setTextEn] = useState(question.textEn);
  const [correctAnswer, setCorrectAnswer] = useState(question.correctAnswer);
  const [correctAnswerEn, setCorrectAnswerEn] = useState(
    question.correctAnswerEn,
  );
  const [aliases, setAliases] = useState((question.aliases ?? []).join(", "));
  const [aliasesEn, setAliasesEn] = useState(
    (question.aliasesEn ?? []).join(", "),
  );
  const [cost, setCost] = useState(String(question.cost));

  const handleSave = () => {
    onUpdate(themeId, question.id, {
      ...question,
      text,
      textEn,
      correctAnswer,
      correctAnswerEn,
      cost: Number(cost),
      aliases: parseAliases(aliases),
      aliasesEn: parseAliases(aliasesEn),
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setText(question.text);
    setTextEn(question.textEn);
    setCorrectAnswer(question.correctAnswer);
    setCorrectAnswerEn(question.correctAnswerEn);
    setAliases((question.aliases ?? []).join(", "));
    setAliasesEn((question.aliasesEn ?? []).join(", "));
    setCost(String(question.cost));
    setIsEditing(false);
  };

  const ruEditBlock = (
    <div className="space-y-2">
      <Input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t("questionsEditor.questionTextRuPlaceholder")}
      />
      <Input
        value={correctAnswer}
        onChange={(e) => setCorrectAnswer(e.target.value)}
        placeholder={t("questionsEditor.questionAnswerRuPlaceholder")}
      />
      <AliasesInput
        label={t("questionsEditor.aliasesRuLabel")}
        placeholder={t("questionsEditor.aliasesRuPlaceholder")}
        value={aliases}
        onChange={setAliases}
      />
    </div>
  );

  const enEditBlock = (
    <div className="space-y-2">
      <Input
        value={textEn}
        onChange={(e) => setTextEn(e.target.value)}
        placeholder={t("questionsEditor.questionTextEnPlaceholder")}
      />
      <Input
        value={correctAnswerEn}
        onChange={(e) => setCorrectAnswerEn(e.target.value)}
        placeholder={t("questionsEditor.questionAnswerEnPlaceholder")}
      />
      <AliasesInput
        label={t("questionsEditor.aliasesEnLabel")}
        placeholder={t("questionsEditor.aliasesEnPlaceholder")}
        value={aliasesEn}
        onChange={setAliasesEn}
      />
    </div>
  );

  const ruViewBlock = (
    <div>
      <p
        className={cn(
          "truncate",
          isEn ? "text-sm text-muted-foreground" : "font-semibold",
        )}
      >
        {question.text}
      </p>
      <p className="text-xs text-green-600 dark:text-green-400">
        {t("questionsEditor.answerPrefix")} {question.correctAnswer}
      </p>
      {(question.aliases ?? []).length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1.5">
          {(question.aliases ?? []).map((a) => (
            <Badge key={a} variant="secondary" className="text-[10px]">
              {a}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );

  const enViewBlock = (
    <div>
      <p
        className={cn(
          "truncate",
          isEn ? "font-semibold" : "text-sm text-muted-foreground",
        )}
      >
        {question.textEn}
      </p>
      <p className="text-xs text-green-700 dark:text-green-500">
        {t("questionsEditor.answerPrefix")} {question.correctAnswerEn}
      </p>
      {(question.aliasesEn ?? []).length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1.5">
          {(question.aliasesEn ?? []).map((a) => (
            <Badge key={a} variant="secondary" className="text-[10px]">
              {a}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="border rounded-md p-3 bg-background hover:border-primary/30 transition-colors">
      {isEditing ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {isEn ? (
              <>
                {enEditBlock}
                {ruEditBlock}
              </>
            ) : (
              <>
                {ruEditBlock}
                {enEditBlock}
              </>
            )}
          </div>
          <div className="flex justify-between items-center">
            <Select value={cost} onValueChange={setCost}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COST_OPTIONS.map((v) => (
                  <SelectItem key={v} value={String(v)}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave}>
                {t("questionsEditor.save")}
              </Button>
              <Button size="sm" variant="outline" onClick={handleCancel}>
                {t("questionsEditor.cancel")}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-4">
          <div className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-md text-sm min-w-12.5 text-center shrink-0">
            {question.cost}
          </div>
          <div className="flex-1 min-w-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1">
              {isEn ? (
                <>
                  {enViewBlock}
                  {ruViewBlock}
                </>
              ) : (
                <>
                  {ruViewBlock}
                  {enViewBlock}
                </>
              )}
            </div>
          </div>
          <div className="flex gap-1 shrink-0">
            <Button
              size="icon-xs"
              variant="ghost"
              onClick={() => setIsEditing(true)}
            >
              <Pencil className="size-4" />
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="icon-xs" variant="ghost">
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    {t("questionsEditor.deleteQuestionTitle")}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {t("questionsEditor.deleteQuestionDescription")}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>
                    {t("questionsEditor.cancel")}
                  </AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    onClick={() => onDelete(themeId, question.id)}
                  >
                    <Trash2 className="size-3.5" />
                    <span>{t("questionsEditor.delete")}</span>
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}
    </div>
  );
}
