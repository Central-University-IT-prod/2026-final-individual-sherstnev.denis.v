// ИИ помогал с дизайном и startGame

import * as z from "zod";
import useGameStore from "@/stores/gameStore";
import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Keycap } from "@/components/ui/keycap";
import { Kbd } from "@/components/ui/kbd";
import { Button } from "@/components/ui/button";
import { Gamepad2, Plus, X } from "lucide-react";
import { Link } from "react-router";
import { keys } from "@/lib/data";
import { toast } from "sonner";
import { generateGame } from "@/lib/utils";
import { GameStartAlert } from "@/components/alerts/game-start";
import useStatsStore from "@/stores/statsStore";
import { useTranslation } from "react-i18next";
import {
    PlayerCountSlider,
    MIN_PLAYERS,
} from "@/components/player-count-slider";
import useQuestionStore from "@/stores/questionStore";

export default function RegScreen() {
    const {
        players,
        addPlayer,
        setCurrentStep,
        setGameQuestions,
        setCurrentPlayer,
        maxPlayers,
        setMaxPlayers,
        resetGame
    } = useGameStore();
    const { setDateStart, resetCurrentGame } = useStatsStore();
    const { themes } = useQuestionStore();
    const { t } = useTranslation();

    const [currentPlayerId, setCurrentPlayerId] = useState(1);
    const [currentKey, setCurrentKey] = useState(keys[0]);
    const [name, setName] = useState("");
    const [opacity, setOpacity] = useState(1);
    const [showStartAlert, setShowStartAlert] = useState(false);

    useEffect(() => {
        if (players && players.length > 0) {
            const maxId = Math.max(...players.map((p) => p.id), 0);
            setCurrentPlayerId(maxId + 1);
            const nextKey = keys.find((k) => !players.some((p) => p.key === k));
            if (nextKey) setCurrentKey(nextKey);
        }
    }, [players]);

    useEffect(() => {
        const keyEventHandler = (e: KeyboardEvent) => {
            if (e.altKey && e.key.length === 1) {
                if (
                    players.some((player) => player.key === e.key.toUpperCase())
                ) {
                    toast.error(t("reg.errors.keyTaken"));
                    return;
                } else {
                    setCurrentKey(e.key.toUpperCase());
                }
            }
        };
        document.addEventListener("keydown", keyEventHandler);

        return () => {
            document.removeEventListener("keydown", keyEventHandler);
        };
    }, [players, t]);

    function savePlayer() {
        const nameValidation = z.string().min(1).max(20);
        const result = nameValidation.safeParse(name);
        if (!result.success) {
            toast.error(t("reg.errors.nameLength"));
            return;
        }
        setOpacity(0);
        setTimeout(() => {
            addPlayer({
                id: currentPlayerId,
                name: name,
                key: currentKey,
                points: 0,
            });
            setCurrentKey(
                keys.filter(
                    (key) =>
                        !players.some((p) => p.key === key) &&
                        key !== currentKey,
                )[0],
            );
            setCurrentPlayerId((player) => player + 1);
            setName("");
            setOpacity(1);
        }, 300);
    }

    function startGame() {
        if (players.length < MIN_PLAYERS) {
            toast.error(t("reg.errors.minPlayers"));
            return;
        }

        const requiredCosts = new Set<number>([
            100, 200, 300, 400, 500, 600, 700, 800, 900, 1000,
        ]);
        const validThemes = themes.filter((theme) => {
            if (!theme || !Array.isArray(theme.questions)) return false;
            const costs = new Set(theme.questions.map((q) => q.cost));
            for (const c of requiredCosts) if (!costs.has(c)) return false;
            return true;
        });
        if (validThemes.length < 12) {
            toast.error(t("questionsEditor.toastNotEnoughQuestions"));
            return;
        }
        setDateStart(new Date());
        const { themesFirstRound, themesSecondRound, finalTheme, specials } =
            generateGame(themes);
        setGameQuestions(
            themesFirstRound,
            themesSecondRound,
            finalTheme,
            specials,
        );
        setCurrentPlayer(players[0].id);
        setShowStartAlert(true);
    }

    return (
        <>
            {showStartAlert && (
                <GameStartAlert
                    onDone={() => {
                        setShowStartAlert(false);
                        setCurrentStep(1);
                    }}
                />
            )}
            <div
                className="flex justify-between items-start min-h-[70vh] flex-wrap transition-opacity duration-300"
                style={{ opacity: opacity }}
            >
                <div className="flex flex-col gap-4 max-w-1/2 mt-5">
                    <div className="flex gap-2 items-center">
                        <header className="text-4xl font-black text-primary tracking-tight uppercase italic">
                            {t("reg.title")}
                        </header>
                    </div>
                    <div>
                        <Label className="mb-3">{t("reg.nameLabel")}</Label>
                        <Input
                            className="w-full p-5"
                            placeholder={t("reg.namePlaceholder")}
                            value={name}
                            onChange={(evt) => setName(evt.target.value)}
                            onKeyDown={(evt) => {
                                if (
                                    evt.key == "Enter" &&
                                    opacity !== 0 &&
                                    players.length < maxPlayers
                                ) {
                                    savePlayer();
                                }
                            }}
                        />
                    </div>
                </div>
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2 mt-10 mb-3">
                        <span>{t("reg.yourKey")}</span>
                        <Keycap>{currentKey}</Keycap>
                        <span>{t("reg.pressToAnswer")}</span>
                    </div>
                    <span className="text-sm text-foreground/40">
                        {t("reg.changeKey")} <Kbd>Alt</Kbd> +{" "}
                        <Kbd>{t("reg.letterKey")}</Kbd>
                    </span>
                </div>
                <div className="w-full bg-secondary/30 border border-border rounded-2xl px-6 py-5">
                    <PlayerCountSlider
                        value={maxPlayers}
                        onChange={(v) => setMaxPlayers(v)}
                        lockedMin={players.length}
                    />
                </div>

                <div className="w-full flex gap-5 items-center">
                    <Button
                        className="text-md p-5 flex gap-3 items-center"
                        onClick={savePlayer}
                        disabled={players.length >= maxPlayers}
                    >
                        <span>{t("reg.addPlayer")}</span>
                        <Plus className="size-6" />
                    </Button>
                    <Link to="/">
                        <Button
                            className="text-md p-5 flex gap-3 items-center"
                            variant={"destructive"}
                            onClick={() => {
                                resetGame();
                                resetCurrentGame();
                            }}
                        >
                            <span>{t("reg.exit")}</span>
                            <X className="size-6" />
                        </Button>
                    </Link>
                </div>
                <Button
                    className="font-bold uppercase tracking-wider h-12 px-8 flex gap-3 items-center mx-auto"
                    onClick={startGame}
                >
                    <span>{t("reg.startGame")}</span>
                    <Gamepad2 className="size-6" />
                </Button>
            </div>
        </>
    );
}
