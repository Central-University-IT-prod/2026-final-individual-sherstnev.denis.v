import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Users } from "lucide-react";
import { toast } from "sonner";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
const CHECKPOINTS = Array.from(
  { length: MAX_PLAYERS - MIN_PLAYERS + 1 },
  (_, i) => i + MIN_PLAYERS,
);

interface PlayerCountSliderProps {
  value: number;
  onChange: (value: number) => void;
  lockedMin?: number;
}

export function PlayerCountSlider({
  value,
  onChange,
  lockedMin = MIN_PLAYERS,
}: PlayerCountSliderProps) {
  const { t } = useTranslation();
  const trackRef = useRef<HTMLDivElement>(null);

  const effectiveMin = Math.max(MIN_PLAYERS, lockedMin);
  const percent = ((value - MIN_PLAYERS) / (MAX_PLAYERS - MIN_PLAYERS)) * 100;

  function getValueFromPointer(clientX: number): number {
    if (!trackRef.current) return value;
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Math.round(ratio * (MAX_PLAYERS - MIN_PLAYERS)) + MIN_PLAYERS;
  }

  function tryChange(next: number, showToast: boolean) {
    if (next < effectiveMin) {
      if (showToast) {
        toast.error(t("reg.playerCount.lockedError", { count: lockedMin }));
      }
      return;
    }
    onChange(next);
  }

  function handleTrackClick(e: React.MouseEvent<HTMLDivElement>) {
    tryChange(getValueFromPointer(e.clientX), true);
  }

  function handleThumbMouseDown(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    const handleMouseMove = (ev: MouseEvent) => {
      const next = getValueFromPointer(ev.clientX);
      onChange(Math.max(effectiveMin, next));
    };
    const handleMouseUp = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  }

  function handleThumbTouchStart(e: React.TouchEvent) {
    e.stopPropagation();

    const handleTouchMove = (ev: TouchEvent) => {
      if (ev.touches[0]) {
        const next = getValueFromPointer(ev.touches[0].clientX);
        onChange(Math.max(effectiveMin, next));
      }
    };
    const handleTouchEnd = () => {
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      tryChange(value - 1, true);
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      tryChange(Math.min(MAX_PLAYERS, value + 1), false);
    }
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Users className="size-4 text-muted-foreground" />
          <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            {t("reg.playerCount.label")}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-3xl font-black text-primary tabular-nums leading-none">
            {value}
          </span>
        </div>
      </div>
      <div className="px-3">
        <div
          ref={trackRef}
          className="relative h-10 flex items-center cursor-pointer select-none"
          onClick={handleTrackClick}
        >
          <div className="absolute w-full h-1.25 rounded-full bg-secondary" />

          {effectiveMin > MIN_PLAYERS && (
            <div
              className="absolute h-1.25 rounded-full bg-muted-foreground/30 transition-all duration-150 ease-out"
              style={{
                width: `${((effectiveMin - MIN_PLAYERS) / (MAX_PLAYERS - MIN_PLAYERS)) * 100}%`,
              }}
            />
          )}

          <div
            className="absolute h-1.25 rounded-full bg-primary transition-all duration-150 ease-out"
            style={{ width: `${percent}%` }}
          />

          {CHECKPOINTS.map((checkpoint) => {
            const cpPercent =
              ((checkpoint - MIN_PLAYERS) / (MAX_PLAYERS - MIN_PLAYERS)) * 100;
            const isActive = checkpoint < value;
            const isCurrent = checkpoint === value;
            const isLocked = checkpoint < effectiveMin;

            return (
              <div
                key={checkpoint}
                className="absolute -translate-x-1/2 flex items-center justify-center z-10"
                style={{ left: `${cpPercent}%` }}
                onClick={(e) => {
                  e.stopPropagation();
                  tryChange(checkpoint, true);
                }}
              >
                {isCurrent ? (
                  <div
                    className="relative flex items-center justify-center cursor-grab active:cursor-grabbing focus:outline-none"
                    onMouseDown={handleThumbMouseDown}
                    onTouchStart={handleThumbTouchStart}
                    onKeyDown={handleKeyDown}
                    tabIndex={0}
                    role="slider"
                    aria-valuemin={effectiveMin}
                    aria-valuemax={MAX_PLAYERS}
                    aria-valuenow={value}
                    aria-label={t("reg.playerCount.label")}
                  >
                    <div className="absolute size-10 rounded-full bg-primary/10" />
                    <div className="relative size-6 rounded-full bg-background border-[3px] border-primary shadow-lg shadow-primary/30 hover:scale-110 focus:scale-110 transition-transform z-10" />
                  </div>
                ) : isLocked ? (
                  <div className="size-3 rounded-full bg-primary border border-muted-foreground/20 cursor-not-allowed transition-all duration-150" />
                ) : isActive ? (
                  <div className="size-3 rounded-full bg-primary transition-all duration-150 hover:scale-110 cursor-pointer" />
                ) : (
                  <div className="size-3 rounded-full bg-background border-2 border-border transition-all duration-150 hover:border-primary/60 hover:scale-110 cursor-pointer" />
                )}
              </div>
            );
          })}
        </div>

        <div className="relative h-5 mt-0.5">
          {CHECKPOINTS.map((checkpoint) => {
            const cpPercent =
              ((checkpoint - MIN_PLAYERS) / (MAX_PLAYERS - MIN_PLAYERS)) * 100;
            const isCurrent = checkpoint === value;
            const isLocked = checkpoint < effectiveMin;

            return (
              <span
                key={checkpoint}
                className={`absolute -translate-x-1/2 text-xs font-medium transition-all duration-200 select-none ${
                  isCurrent
                    ? "text-primary font-bold scale-110 origin-top cursor-default"
                    : isLocked
                      ? "text-muted-foreground/40 cursor-not-allowed line-through"
                      : "text-muted-foreground hover:text-foreground cursor-pointer"
                }`}
                style={{ left: `${cpPercent}%` }}
                onClick={(e) => {
                  e.stopPropagation();
                  tryChange(checkpoint, true);
                }}
              >
                {checkpoint}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
