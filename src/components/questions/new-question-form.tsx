import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocale } from "@/lib/use-locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { parseAliases, COST_OPTIONS } from "./utils";
import { AliasesInput } from "./aliases-input";
import type { Question } from "@/lib/types";

export function NewQuestionForm({
  themeId,
  onCreate,
}: {
  themeId: number;
  onCreate: (themeId: number, q: Question) => void;
}) {
  const { t } = useTranslation();
  const { isEn } = useLocale();

  const [text, setText] = useState("");
  const [textEn, setTextEn] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [correctAnswerEn, setCorrectAnswerEn] = useState("");
  const [aliases, setAliases] = useState("");
  const [aliasesEn, setAliasesEn] = useState("");
  const [cost, setCost] = useState("");

  const handleCreate = () => {
    if (!text || !correctAnswer || !cost) return;
    onCreate(themeId, {
      id: Date.now(),
      text,
      textEn: textEn || text,
      correctAnswer,
      correctAnswerEn: correctAnswerEn || correctAnswer,
      cost: Number(cost),
      aliases: parseAliases(aliases),
      aliasesEn: parseAliases(aliasesEn),
    });
    setText("");
    setTextEn("");
    setCorrectAnswer("");
    setCorrectAnswerEn("");
    setAliases("");
    setAliasesEn("");
    setCost("");
  };

  const ruBlock = (
    <div className="space-y-3">
      <Input
        placeholder={t("questionsEditor.questionRuPlaceholder")}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <Input
        placeholder={t("questionsEditor.answerRuPlaceholder")}
        value={correctAnswer}
        onChange={(e) => setCorrectAnswer(e.target.value)}
      />
      <AliasesInput
        label={t("questionsEditor.aliasesRuLabel")}
        placeholder={t("questionsEditor.aliasesRuPlaceholder")}
        value={aliases}
        onChange={setAliases}
      />
    </div>
  );

  const enBlock = (
    <div className="space-y-3">
      <Input
        placeholder={t("questionsEditor.questionEnPlaceholder")}
        value={textEn}
        onChange={(e) => setTextEn(e.target.value)}
      />
      <Input
        placeholder={t("questionsEditor.answerEnPlaceholder")}
        value={correctAnswerEn}
        onChange={(e) => setCorrectAnswerEn(e.target.value)}
      />
      <AliasesInput
        label={t("questionsEditor.aliasesEnLabel")}
        placeholder={t("questionsEditor.aliasesEnPlaceholder")}
        value={aliasesEn}
        onChange={setAliasesEn}
      />
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/30 p-4 rounded-md border border-dashed">
      {isEn ? (
        <>
          {enBlock}
          {ruBlock}
        </>
      ) : (
        <>
          {ruBlock}
          {enBlock}
        </>
      )}
      <div className="md:col-span-2 flex gap-4 items-end">
        <div className="w-40">
          <Label className="text-[10px] uppercase text-muted-foreground">
            {t("questionsEditor.costLabel")}
          </Label>
          <Select value={cost} onValueChange={setCost}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("questionsEditor.costPlaceholder")} />
            </SelectTrigger>
            <SelectContent>
              {COST_OPTIONS.map((v) => (
                <SelectItem key={v} value={String(v)}>
                  {v}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button className="flex-1" onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" /> {t("questionsEditor.addQuestion")}
        </Button>
      </div>
    </div>
  );
}
