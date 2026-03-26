import useGameStore from "@/stores/gameStore";
import { steps } from "@/lib/steps";
import { useTranslation } from "react-i18next";

export function GameProgress() {
  const { currentStep } = useGameStore();
  const { t } = useTranslation();

  return (
    <div className="w-full px-20">
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden mt-4">
        <div
          className="h-full bg-primary transition-all duration-300 ease-in-out"
          style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
        />
      </div>
      <div
        className="rounded-full size-5 border-primary border-6 bg-white relative bottom-3.5 flex justify-center items-center"
        style={{
          left: `calc(${(currentStep / (steps.length - 1)) * 100}% - 10px)`,
        }}
      />
      <span
        className="text-sm text-gray-500 relative py-2 px-3 bg-background rounded-sm"
        style={{
          left: `calc(${(currentStep / (steps.length - 1)) * 100}% - 40px)`,
        }}
      >
        {t(steps[currentStep]?.name ?? "steps.registration")}
      </span>
    </div>
  );
}
