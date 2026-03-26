// для дизайна и компоновки хедера был использован ИИ

import { ChartNoAxesColumn, Code, Pencil, RotateCcw } from "lucide-react";
import { GameProgress } from "@/components/game-progress";
import { ModeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/lang-switcher";
import useGameStore from "@/stores/gameStore";
import { useLocation } from "react-router";
import useStatsStore from "@/stores/statsStore";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { IconButton } from "@/components/icon-button";

export function Header() {
  const { devMode, toggleDevMode, resetGame } = useGameStore();
  const { resetCurrentGame } = useStatsStore();
  const location = useLocation();
  const { t } = useTranslation();

  const isGame = location.pathname === "/game";
  return (
    <header className="w-full px-5 pt-5 pb-2 flex items-start gap-4 z-60">
      <Link to="/" className="shrink-0 mt-1 select-none" tabIndex={-1}>
        <span className="text-xl font-black text-primary tracking-tight uppercase italic leading-none">
          {t("home.title")}
        </span>
      </Link>

      {isGame ? (
        <div className="flex-1 min-w-0">
          <GameProgress />
        </div>
      ) : (
        <div className="flex-1" />
      )}

      <nav className="flex items-center gap-1.5 shrink-0 mt-0.5">
        {isGame && (
          <>
            <IconButton
              icon={RotateCcw}
              variant="outline"
              onClick={() => {
                resetGame();
                resetCurrentGame();
              }}
              tooltip={t("layout.restart")}
            />
            <IconButton
              icon={Code}
              variant={devMode ? "default" : "outline"}
              onClick={toggleDevMode}
              tooltip={"Dev-mode"}
            />
          </>
        )}
        <IconButton
          icon={Pencil}
          variant="outline"
          href="/questions"
          tooltip={t("layout.questions")}
        />
        <IconButton
          icon={ChartNoAxesColumn}
          variant="outline"
          href="/stats"
          tooltip={t("layout.stats")}
        />
        <LanguageSwitcher />
        <ModeToggle />
      </nav>
    </header>
  );
}
