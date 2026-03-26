import type { Player } from "@/lib/types";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface Answer {
    player: { id: number; name: string };
    answer: string;
    isCorrect: boolean;
    pointsEarned: number;
}

export interface Game {
    players: Player[];
    answers: Answer[];
    dateStart: Date | null;
    dateEnd: Date | null;
}

interface StatsState {
    games: Game[];
    currentGame: Game;
}

interface StatsActions {
    saveGame: (players: Player[]) => void;
    setDateStart: (dateStart: Date) => void;
    setDateEnd: (dateEnd: Date) => void;
    addAnswer: (answer: Answer) => void;
    resetCurrentGame: () => void;
}

const useStatsStore = create<StatsState & StatsActions>()(
    persist(
        (set) => ({
            games: [],
            currentGame: {
                players: [],
                answers: [],
                dateStart: null,
                dateEnd: null,
            },
            resetCurrentGame: () =>
                set({
                    currentGame: {
                        players: [],
                        answers: [],
                        dateStart: null,
                        dateEnd: null,
                    },
                }),
            saveGame: (players) =>
                set((state) => ({
                    games: [
                        ...state.games,
                        { ...state.currentGame, players: players },
                    ],
                    currentGame: {
                        players: [],
                        answers: [],
                        dateStart: null,
                        dateEnd: null,
                    },
                })),
            setDateStart: (dateStart) =>
                set((state) => ({
                    currentGame: {
                        ...state.currentGame,
                        dateStart: dateStart,
                    },
                })),
            setDateEnd: (dateEnd) =>
                set((state) => ({
                    currentGame: {
                        ...state.currentGame,
                        dateEnd: dateEnd,
                    },
                })),
            addAnswer: (answer: Answer) =>
                set((state) => ({
                    currentGame: {
                        ...state.currentGame,
                        answers: [...state.currentGame.answers, answer],
                    },
                })),
        }),
        {
            name: "stats-storage",
            storage: createJSONStorage(() => localStorage),
        },
    ),
);

export default useStatsStore;
