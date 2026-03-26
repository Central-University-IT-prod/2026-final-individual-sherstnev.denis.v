import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";
import type { QuestionTheme } from "@/lib/types";

export function NewThemeForm({
    onCreate,
}: {
    onCreate: (theme: QuestionTheme) => void;
}) {
    const { t } = useTranslation();
    const [name, setName] = useState("");
    const [nameEn, setNameEn] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        onCreate({
            id: Date.now(),
            name,
            nameEn: nameEn || name,
            questions: [],
        });
        setName("");
        setNameEn("");
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-xl font-bold">
                    {t("questionsEditor.createThemeTitle")}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col md:flex-row gap-4"
                >
                    <div className="grid w-full items-center gap-1.5">
                        <Label htmlFor="theme-name">
                            {t("questionsEditor.themeNameRu")}
                        </Label>
                        <Input
                            id="theme-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t(
                                "questionsEditor.themeNameRuPlaceholder",
                            )}
                        />
                    </div>
                    <div className="grid w-full items-center gap-1.5">
                        <Label htmlFor="theme-name-en">
                            {t("questionsEditor.themeNameEn")}
                        </Label>
                        <Input
                            id="theme-name-en"
                            value={nameEn}
                            onChange={(e) => setNameEn(e.target.value)}
                            placeholder={t(
                                "questionsEditor.themeNameEnPlaceholder",
                            )}
                        />
                    </div>
                    <Button type="submit" className="md:mt-6">
                        <Plus className="mr-2 h-4 w-4" />{" "}
                        {t("questionsEditor.addTheme")}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
