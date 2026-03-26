import type { Question, QuestionTheme } from "@/lib/types";
import { questionThemes } from "@/lib/data";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface QuestionSet {
  id: number;
  name: string;
  themes: QuestionTheme[];
}

interface QuestionsState {
  sets: QuestionSet[];
  activeSetId: number | null;
  themes: QuestionTheme[];
}

interface QuestionsActions {
  createQuestion: (themeId: number, question: Question) => void;
  getAllQuestions: () => Question[];
  updateQuestion: (
    themeId: number,
    questionId: number,
    question: Question,
  ) => void;
  deleteQuestion: (themeId: number, questionId: number) => void;
  createTheme: (theme: QuestionTheme) => void;
  getAllThemes: () => QuestionTheme[];
  updateTheme: (themeId: number, theme: QuestionTheme) => void;
  deleteTheme: (themeId: number) => void;

  createSet: (name?: string, themes?: QuestionTheme[]) => number;
  switchSet: (setId: number) => void;
  renameSet: (setId: number, name: string) => void;
  deleteSet: (setId: number) => void;
  importThemesAsSet: (themes: QuestionTheme[], name?: string) => boolean;
  exportActiveSet: () => QuestionTheme[] | null;
}

function validateThemes(data: QuestionTheme[]): data is QuestionTheme[] {
  if (!Array.isArray(data)) return false;
  for (const t of data) {
    if (typeof t !== "object" || typeof t.id !== "number") return false;
    if (typeof t.name !== "string" || typeof t.nameEn !== "string")
      return false;
    if (!Array.isArray(t.questions)) return false;
    for (const q of t.questions) {
      if (typeof q !== "object" || typeof q.id !== "number") return false;
      if (typeof q.text !== "string" || typeof q.textEn !== "string")
        return false;
      if (
        typeof q.correctAnswer !== "string" ||
        typeof q.correctAnswerEn !== "string"
      )
        return false;
      if (typeof q.cost !== "number") return false;
    }
  }
  return true;
}

const questionStore = create<QuestionsState & QuestionsActions>()(
  persist(
    (set, get) => ({
      sets: [
        {
          id: Date.now(),
          name: "Default",
          themes: questionThemes,
        },
      ],
      activeSetId: null,
      themes: questionThemes,

      createSet: (name = "New set", themes = []) => {
        const id = Date.now() + Math.floor(Math.random() * 1000);
        set((state) => ({
          sets: [...state.sets, { id, name, themes }],
          activeSetId: id,
          themes,
        }));
        return id;
      },

      renameSet: (setId: number, name: string) => {
        set((state) => {
          const sets = state.sets.map((s) =>
            s.id === setId ? { ...s, name } : s,
          );
          const active =
            sets.find((s) => s.id === state.activeSetId) || sets[0];
          return { sets, themes: active.themes };
        });
      },

      switchSet: (setId: number) => {
        set((state) => {
          const s = state.sets.find((x) => x.id === setId) || state.sets[0];
          return {
            activeSetId: s?.id ?? null,
            themes: s?.themes ?? [],
          };
        });
      },

      deleteSet: (setId: number) => {
        set((state) => {
          const newSets = state.sets.filter((s) => s.id !== setId);
          const next = newSets[0];
          return {
            sets: newSets,
            activeSetId: next?.id ?? null,
            themes: next?.themes ?? [],
          };
        });
      },

      importThemesAsSet: (themes: QuestionTheme[], name = "Imported set") => {
        if (!validateThemes(themes)) return false;
        const id = Date.now() + Math.floor(Math.random() * 1000);
        set((state) => ({
          sets: [...state.sets, { id, name, themes }],
          activeSetId: id,
          themes,
        }));
        return true;
      },

      exportActiveSet: () => {
        const state = get();
        const setObj =
          state.sets.find((s) => s.id === state.activeSetId) || state.sets[0];
        return setObj ? setObj.themes : null;
      },

      createQuestion: (themeId: number, question: Question) => {
        set((state) => {
          const targetId = state.activeSetId ?? state.sets[0]?.id;
          const sets = state.sets.map((s) =>
            s.id === targetId
              ? {
                  ...s,
                  themes: s.themes.map((theme) =>
                    theme.id === themeId
                      ? { ...theme, questions: [...theme.questions, question] }
                      : theme,
                  ),
                }
              : s,
          );
          const active = sets.find((s) => s.id === targetId) || sets[0];
          return { sets, themes: active.themes };
        });
      },

      getAllQuestions: () => {
        return get().themes.flatMap((theme) => theme.questions);
      },

      updateQuestion: (
        themeId: number,
        questionId: number,
        question: Question,
      ) => {
        set((state) => {
          const targetId = state.activeSetId ?? state.sets[0]?.id;
          const sets = state.sets.map((s) =>
            s.id === targetId
              ? {
                  ...s,
                  themes: s.themes.map((theme) =>
                    theme.id === themeId
                      ? {
                          ...theme,
                          questions: theme.questions.map((q) =>
                            q.id === questionId ? { ...q, ...question } : q,
                          ),
                        }
                      : theme,
                  ),
                }
              : s,
          );
          const active = sets.find((s) => s.id === targetId) || sets[0];
          return { sets, themes: active.themes };
        });
      },

      deleteQuestion: (themeId: number, questionId: number) => {
        set((state) => {
          const targetId = state.activeSetId ?? state.sets[0]?.id;
          const sets = state.sets.map((s) =>
            s.id === targetId
              ? {
                  ...s,
                  themes: s.themes.map((theme) =>
                    theme.id === themeId
                      ? {
                          ...theme,
                          questions: theme.questions.filter(
                            (q) => q.id !== questionId,
                          ),
                        }
                      : theme,
                  ),
                }
              : s,
          );
          const active = sets.find((s) => s.id === targetId) || sets[0];
          return { sets, themes: active.themes };
        });
      },

      createTheme: (theme: QuestionTheme) => {
        set((state) => {
          const targetId = state.activeSetId ?? state.sets[0]?.id;
          const sets = state.sets.map((s) =>
            s.id === targetId ? { ...s, themes: [...s.themes, theme] } : s,
          );
          const active = sets.find((s) => s.id === targetId) || sets[0];
          return { sets, themes: active.themes };
        });
      },

      getAllThemes: () => {
        return get().themes;
      },

      updateTheme: (themeId: number, theme: QuestionTheme) => {
        set((state) => {
          const targetId = state.activeSetId ?? state.sets[0]?.id;
          const sets = state.sets.map((s) =>
            s.id === targetId
              ? {
                  ...s,
                  themes: s.themes.map((t) =>
                    t.id === themeId ? { ...t, ...theme } : t,
                  ),
                }
              : s,
          );
          const active = sets.find((s) => s.id === targetId) || sets[0];
          return { sets, themes: active.themes };
        });
      },

      deleteTheme: (themeId: number) => {
        set((state) => {
          const targetId = state.activeSetId ?? state.sets[0]?.id;
          const sets = state.sets.map((s) =>
            s.id === targetId
              ? { ...s, themes: s.themes.filter((t) => t.id !== themeId) }
              : s,
          );
          const active = sets.find((s) => s.id === targetId) || sets[0];
          return { sets, themes: active.themes };
        });
      },
    }),
    {
      name: "questions-sets",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export default questionStore;
