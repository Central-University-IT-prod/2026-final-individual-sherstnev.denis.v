import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

interface DevControlsProps {
  devMode: boolean;
  toResults: () => void;
}

export function DevControls({ devMode, toResults }: DevControlsProps) {
  const { t } = useTranslation();

  if (!devMode) return null;

  return (
    <div className="flex gap-5 items-center mt-4">
      <div className="flex justify-start items-center gap-5 py-4">
        <div className="flex gap-2 items-center">
          <div className="bg-yellow-400 size-8 rounded-sm shadow-md" />
          <span>{t("round.devMode.catInBag")}</span>
        </div>
        <div className="flex gap-2 items-center">
          <div className="bg-fuchsia-400 size-8 rounded-sm shadow-md" />
          <span>{t("round.devMode.auction")}</span>
        </div>
      </div>
      <Button onClick={toResults} variant={"outline"}>
        {t("round.devMode.toResults")} <ArrowRight className="ml-2 size-4" />
      </Button>
    </div>
  );
}
