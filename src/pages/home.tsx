// так как главная страница призвана завлечь пользователей, то для супермегакрасивого дизайна мне пришлось использовать ИИ

import { Button } from "@/components/ui/button";
import { Swords, BookOpen, HelpCircle } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import kuleshovImage from "@/assets/kuleshov.webp";

export default function Home() {
  const { t } = useTranslation();

  const stats = [
    { icon: BookOpen, label: t("home.stats.themesLabel"), value: t("home.stats.themes") },
    { icon: HelpCircle, label: t("home.stats.questionsLabel"), value: t("home.stats.questions") },
  ];

  return (
    <div className="relative flex h-[80vh] w-full items-center justify-center overflow-hidden bg-background">
      <div
        className="absolute inset-0 opacity-[0.04] dark:opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--foreground) 1px, transparent 1px), linear-gradient(to bottom, var(--foreground) 1px, transparent 1px)",
          backgroundSize: "3rem 3rem",
        }}
      />

      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center gap-8 px-6 md:flex-row lg:gap-12">
        <div className="flex w-1/2 flex-col items-center gap-6 text-center md:items-start md:text-left">
          <div className="space-y-4">
            <h1
              className="text-7xl font-black uppercase tracking-tighter"
              style={{
                color: "transparent",
                backgroundImage:
                  "linear-gradient(135deg, color-mix(in oklch, var(--primary) 60%, white) 0%, var(--primary) 50%, color-mix(in oklch, var(--primary) 80%, black) 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
              }}
            >
              {t("home.title")}
            </h1>
            <p className="max-w-md text-lg font-medium text-muted-foreground md:text-xl">
              {t("home.subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 md:justify-start">
            {stats.map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="flex items-center gap-4 rounded-xl px-5 py-3 backdrop-blur-md"
                style={{
                  border: "1px solid color-mix(in oklch, var(--primary) 20%, transparent)",
                  background: "color-mix(in oklch, var(--primary) 8%, transparent)",
                }}
              >
                <Icon className="size-5" style={{ color: "var(--primary)" }} />
                <div className="flex flex-col items-start">
                  <span className="text-xs font-bold uppercase opacity-70" style={{ color: "var(--primary)" }}>
                    {label}
                  </span>
                  <span className="font-bold text-foreground">{value}</span>
                </div>
              </div>
            ))}
          </div>

          <Button
            className="group mt-4 w-full rounded-full px-10 py-8 text-xl font-bold uppercase tracking-wider transition-all duration-200 hover:scale-[1.03] hover:opacity-90 md:w-auto bg-primary text-primary-foreground"
            asChild
          >
            <Link to="/game">
              <Swords className="mr-3 size-7 transition-transform group-hover:-rotate-12" />
              {t("home.startGame")}
            </Link>
          </Button>
        </div>

        <div className="pointer-events-none relative flex w-1/2 justify-center md:block">
          <div
            className="absolute left-1/2 top-1/2 -z-10 h-3/4 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px]"
            style={{ background: "color-mix(in oklch, var(--primary) 20%, transparent)" }}
          />
          <img
            src={kuleshovImage}
            alt={t("home.imageAlt")}
            className="max-h-[50vh] w-auto md:max-h-[70vh] md:scale-125 md:object-bottom lg:max-h-[80vh]"
            style={{ filter: `drop-shadow(0 0 25px color-mix(in oklch, var(--primary) 40%, transparent))` }}
          />
        </div>
      </div>
    </div>
  );
}