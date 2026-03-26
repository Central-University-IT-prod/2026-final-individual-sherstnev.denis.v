import { create } from "zustand";
import {
  type Player,
  type QuestionTheme,
  type Question,
  type SpecialData,
} from "@/lib/types";
import { persist, createJSONStorage } from "zustand/middleware";
import useStatsStore from "@/stores/statsStore";
import { checkAnswer } from "@/lib/utils";

interface GameState {
  devMode: boolean;
  maxPlayers: number;
  currentStep: number;
  finalPlayers: Player[];
  firstRoundThemes: QuestionTheme[];
  secondRoundThemes: QuestionTheme[];
  finalTheme: QuestionTheme | null;
  answeredQuestions: number[];
  players: Player[];
  currentPlayer: number | null;
  answeredPlayers: number[];
  finalAnswers: { [playerId: number]: string };
  specials: { [questionId: number]: SpecialData };
  currentQuestion: Question | null;
  sessionAnswers: { [playerId: number]: boolean };
}

interface GameActions {
  resetGame: () => void;
  toggleDevMode: () => void;
  setGameQuestions: (
    firstRoundThemes: QuestionTheme[],
    secondRoundThemes: QuestionTheme[],
    finalTheme: QuestionTheme | null,
    specials: { [questionId: number]: SpecialData },
  ) => void;
  answerQuestion: (
    playerId: number,
    question: Question,
    answer: string,
    last: boolean,
    costOverride?: number,
  ) => boolean;
  setMaxPlayers: (count: number) => void;
  setFinalPlayers: (players: Player[]) => void;
  setCurrentStep: (round: number) => void;
  addPlayer: (player: Player) => void;
  removePlayer: (playerId: number) => void;
  setCurrentPlayer: (playerId: number | null) => void;
  addAnsweredPlayer: (playerId: number) => void;
  clearAnsweredPlayers: () => void;
  markQuestionAnswered: (questionId: number) => void;
  setPlayers: (players: Player[]) => void;
  setFinalAnswer: (playerId: number, answer: string) => void;
  setCurrentQuestion: (question: Question | null) => void;
  setSessionAnswers: (answers: { [playerId: number]: boolean }) => void;
  setSessionAnswer: (playerId: number, correct: boolean) => void;
  clearSessionAnswers: () => void;
  setPlayerPoints: (playerId: number, points: number) => void;
}

const useGameStore = create<GameState & GameActions>()(
  persist(
    (set) => ({
      devMode: false,
      maxPlayers: 3,
      currentStep: 0,
      finalPlayers: [],
      firstRoundThemes: [],
      secondRoundThemes: [],
      finalTheme: null,
      answeredQuestions: [],
      players: [],
      currentPlayer: null,
      answeredPlayers: [],
      finalAnswers: {},
      specials: {},
      currentQuestion: null,
      sessionAnswers: {},

      setFinalAnswer: (playerId, answer) =>
        set((state) => ({
          finalAnswers: {
            ...state.finalAnswers,
            [playerId]: answer,
          },
        })),

      setCurrentQuestion: (question) => set({ currentQuestion: question }),

      setSessionAnswers: (answers) => set({ sessionAnswers: answers }),

      setSessionAnswer: (playerId, correct) =>
        set((state) => ({
          sessionAnswers: {
            ...state.sessionAnswers,
            [playerId]: correct,
          },
        })),

      clearSessionAnswers: () => set({ sessionAnswers: {} }),

      setPlayers: (players) => set({ players }),

      setFinalPlayers: (players) => set({ finalPlayers: players }),

      markQuestionAnswered: (questionId) =>
        set((state) => ({
          answeredQuestions: [...state.answeredQuestions, questionId],
        })),

      setMaxPlayers: (count) => set({ maxPlayers: count }),

      toggleDevMode: () => set((state) => ({ devMode: !state.devMode })),

      setCurrentPlayer: (playerId) => set({ currentPlayer: playerId }),

      setGameQuestions: (
        firstRoundThemes,
        secondRoundThemes,
        finalTheme,
        specials,
      ) => {
        set({
          firstRoundThemes,
          secondRoundThemes,
          finalTheme,
          specials,
        });
      },

      addAnsweredPlayer: (playerId) =>
        set((state) => ({
          answeredPlayers: [...state.answeredPlayers, playerId],
        })),

      clearAnsweredPlayers: () => set({ answeredPlayers: [] }),

      answerQuestion: (playerId, question, answer, last, costOverride) => {
        const isCorrect =
          checkAnswer(answer, question.correctAnswer, question.aliases) ||
          checkAnswer(answer, question.correctAnswerEn, question.aliasesEn);
        set((state) => {
          if (state.answeredQuestions.includes(question.id) && !last) {
            return state;
          }

          const pointsChange =
            costOverride !== undefined ? costOverride : question.cost;

          useStatsStore.getState().addAnswer({
            player: {
              id: state.players.find((pl) => pl.id === playerId)?.id ?? 0,
              name: state.players.find((pl) => pl.id === playerId)?.name ?? "",
            },
            answer: answer,
            isCorrect: isCorrect,
            pointsEarned: isCorrect ? pointsChange : -pointsChange,
          });

          const updatedPlayers = state.players.map((player) => {
            if (player.id === playerId) {
              return {
                ...player,
                points: isCorrect
                  ? player.points + pointsChange
                  : player.points - pointsChange,
              };
            }
            return player;
          });

          const isSpecial = !!state.specials[question.id];
          const shouldClose = isCorrect || last || isSpecial;

          const answeredQuestions = state.answeredQuestions.includes(
            question.id,
          )
            ? state.answeredQuestions
            : shouldClose
              ? [...state.answeredQuestions, question.id]
              : state.answeredQuestions;

          return {
            players: updatedPlayers,
            answeredQuestions,
            currentQuestion: shouldClose ? null : state.currentQuestion,
          };
        });
        return isCorrect;
      },

      addPlayer: (player) =>
        set((state) => ({ players: [...state.players, player] })),

      setPlayerPoints: (playerId, points) =>
        set((state) => ({
          players: state.players.map((p) =>
            p.id === playerId ? { ...p, points } : p,
          ),
        })),

      removePlayer: (playerId) =>
        set((state) => ({
          players: state.players.filter((p) => p.id !== playerId),
        })),

      setCurrentStep: (step) => set({ currentStep: step }),

      resetGame: () => {
        set({
          currentStep: 0,
          maxPlayers: 3,
          finalPlayers: [],
          firstRoundThemes: [],
          secondRoundThemes: [],
          finalTheme: null,
          answeredQuestions: [],
          players: [],
          currentPlayer: null,
          answeredPlayers: [],
          finalAnswers: {},
          specials: {},
          currentQuestion: null,
          sessionAnswers: {},
        });
      },
    }),
    {
      name: "my-game-storage",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export default useGameStore;
