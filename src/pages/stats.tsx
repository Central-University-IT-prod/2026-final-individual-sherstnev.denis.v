// дизайн статистики был сгенерирован с помощью ИИ

import useStatsStore, { type Game } from "@/stores/statsStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Trophy,
  TrendingUp,
  TrendingDown,
  Target,
  Crown,
  Medal,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

export default function Stats() {
  const { games } = useStatsStore();
  const { t } = useTranslation();

  const getGameStats = (game: Game) => {
    const sortedPlayers = [...game.players].sort((a, b) => b.points - a.points);
    const winner = sortedPlayers[0];

    const playerStats = game.players.map((player) => {
      const playerAnswers = game.answers.filter(
        (a) => a.player.id === player.id,
      );
      const correct = playerAnswers.filter((a) => a.isCorrect).length;
      const incorrect = playerAnswers.filter((a) => !a.isCorrect).length;
      const accuracy =
        playerAnswers.length > 0 ? (correct / playerAnswers.length) * 100 : 0;
      const pointsEarned = playerAnswers
        .filter((a) => a.pointsEarned > 0)
        .reduce((sum, a) => sum + a.pointsEarned, 0);
      const pointsLost = Math.abs(
        playerAnswers
          .filter((a) => a.pointsEarned < 0)
          .reduce((sum, a) => sum + a.pointsEarned, 0),
      );

      return {
        player,
        correct,
        incorrect,
        accuracy,
        pointsEarned,
        pointsLost,
      };
    });

    const correctAnswers = game.answers.filter((a) => a.isCorrect);
    const mostValuableAnswer =
      correctAnswers.length > 0
        ? correctAnswers.reduce(
            (max, a) => (a.pointsEarned > max.pointsEarned ? a : max),
            correctAnswers[0],
          )
        : null;

    const duration =
      game.dateStart && game.dateEnd
        ? Math.floor(
            (new Date(game.dateEnd).getTime() -
              new Date(game.dateStart).getTime()) /
              1000,
          )
        : 0;

    return {
      winner,
      playerStats,
      mostValuableAnswer,
      duration,
      sortedPlayers,
    };
  };

  const allTimeStats = {
    totalGames: games.length,
    playerWins: games.reduce(
      (acc, game) => {
        const winner = [...game.players].sort((a, b) => b.points - a.points)[0];
        if (winner) {
          acc[winner.name] = (acc[winner.name] || 0) + 1;
        }
        return acc;
      },
      {} as { [name: string]: number },
    ),
    highestScore: Math.max(
      ...games.flatMap((g) => g.players.map((p) => p.points)),
      0,
    ),
    totalAnswers: games.reduce((sum, g) => sum + g.answers.length, 0),
  };

  const topPlayers = Object.entries(allTimeStats.playerWins)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  if (games.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-6">
        <Trophy className="size-20 text-muted-foreground" />
        <div className="text-center">
          <h2 className="text-3xl font-black text-foreground mb-2 uppercase italic tracking-tight">
            {t("stats.noGames")}
          </h2>
          <p className="text-muted-foreground">{t("stats.noGamesSubtitle")}</p>
        </div>
        <Button className="gap-2" asChild>
          <Link to="/game">
            {t("stats.play")}
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 py-8 pt-4 max-w-6xl mx-auto px-4">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-black text-primary tracking-tight uppercase italic">
          {t("stats.title")}
        </h1>
        <Link to="/">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="size-4" />
            {t("stats.home")}
          </Button>
        </Link>
      </div>

      <Card className="border-2 border-primary/20 bg-linear-to-br from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Trophy className="size-6 text-primary" />
            {t("stats.title")}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-3xl font-black text-primary">
              {allTimeStats.totalGames}
            </span>
            <span className="text-sm text-muted-foreground">
              {t("stats.totalGames")}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-3xl font-black text-primary">
              {allTimeStats.totalAnswers}
            </span>
            <span className="text-sm text-muted-foreground">
              {t("stats.totalAnswers")}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-3xl font-black text-primary">
              {allTimeStats.highestScore}
            </span>
            <span className="text-sm text-muted-foreground">
              {t("stats.highScore")}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            {topPlayers.length > 0 && (
              <>
                <span className="text-3xl font-black text-primary truncate">
                  {topPlayers[0][0]}
                </span>
                <span className="text-sm text-muted-foreground">
                  {t("stats.bestPlayer")}
                </span>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {topPlayers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="size-5 text-yellow-500" />
              {t("stats.topPlayers")}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {topPlayers.map(([name, wins], idx) => (
              <div
                key={name}
                className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex items-center justify-center size-8 rounded-full shrink-0 ${
                      idx === 0
                        ? "bg-yellow-500/20 text-yellow-600"
                        : idx === 1
                          ? "bg-slate-400/20 text-slate-600"
                          : "bg-amber-700/20 text-amber-700"
                    }`}
                  >
                    {idx === 0 ? (
                      <Crown className="size-4" />
                    ) : (
                      <Medal className="size-4" />
                    )}
                  </div>
                  <span className="font-semibold">{name}</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  {wins} {t("stats.wins", { count: wins })}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">{t("stats.history")}</h2>
        {games
          .slice()
          .reverse()
          .map((game, idx) => {
            const stats = getGameStats(game);

            return (
              <Card key={idx} className="overflow-hidden">
                <CardHeader className="bg-secondary/30 pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Trophy className="size-5 text-primary" />
                      {t("stats.game", { number: games.length - idx })}
                    </CardTitle>
                    <div className="text-sm text-muted-foreground">
                      {game.dateStart &&
                        new Date(game.dateStart).toLocaleDateString("ru-RU", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      {stats.duration > 0 && (
                        <span className="ml-2">
                          - {Math.floor(stats.duration / 60)}:
                          {(stats.duration % 60).toString().padStart(2, "0")}
                        </span>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-yellow-50 dark:bg-yellow-500/10 border border-yellow-200 dark:border-yellow-500/30">
                    <Crown className="size-5 text-yellow-600 dark:text-yellow-500" />
                    <span className="font-bold text-yellow-800 dark:text-yellow-400">
                      {t("stats.winner")} {stats.winner?.name}
                    </span>
                    <span className="ml-auto text-yellow-700 dark:text-yellow-500 font-semibold">
                      {stats.winner?.points} {t("stats.points")}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {stats.playerStats.map(
                      ({
                        player,
                        correct,
                        incorrect,
                        accuracy,
                        pointsEarned,
                        pointsLost,
                      }) => (
                        <div
                          key={player.id}
                          className="p-4 rounded-lg border bg-card space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-lg">
                              {player.name}
                            </span>
                            <span className="text-2xl font-black text-primary">
                              {player.points}
                            </span>
                          </div>

                          <div className="flex items-center gap-4 text-sm">
                            <span className="text-muted-foreground">
                              {accuracy.toFixed(0)}
                              {t("stats.accuracy")}
                            </span>

                            <div className="flex items-center gap-2 text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <CheckCircle2 className="size-3.5 text-green-600 dark:text-green-500" />
                                <span>{correct}</span>
                              </div>
                              <span>/</span>
                              <div className="flex items-center gap-1">
                                <XCircle className="size-3.5 text-red-600 dark:text-red-500" />
                                <span>{incorrect}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 text-xs pt-1">
                            <div className="flex items-center gap-1 text-green-600 dark:text-green-500">
                              <TrendingUp className="size-3" />
                              <span>+{pointsEarned}</span>
                            </div>
                            <div className="flex items-center gap-1 text-red-600 dark:text-red-500">
                              <TrendingDown className="size-3" />
                              <span>-{pointsLost}</span>
                            </div>
                          </div>
                        </div>
                      ),
                    )}
                  </div>

                  {stats.mostValuableAnswer && (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
                      <Target className="size-5 text-primary shrink-0" />
                      <div className="flex-1">
                        <span className="text-sm text-muted-foreground">
                          {t("stats.mostValuable")}{" "}
                        </span>
                        <span className="font-semibold">
                          {stats.mostValuableAnswer.player.name}
                        </span>
                        <span className="ml-2 text-primary font-bold">
                          +{stats.mostValuableAnswer.pointsEarned}{" "}
                          {t("stats.points")}
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
      </div>
    </div>
  );
}
