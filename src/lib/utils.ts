import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { QuestionTheme, SpecialData } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface GenerateGameResult {
    themesFirstRound: QuestionTheme[];
    themesSecondRound: QuestionTheme[];
    finalTheme: QuestionTheme | null;
    specials: { [questionId: number]: SpecialData };
}

// generateGame была написана с небольшой помощью ИИ
export function generateGame(
    questionThemes: QuestionTheme[],
): GenerateGameResult {
    const shuffle = <T>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);
    const allThemes = shuffle(questionThemes);

    const pickThemes = (
        pool: QuestionTheme[],
        count: number,
        costs: number[],
    ) => {
        const suitable = pool.filter((t) => {
            const uniqueCosts = new Set(t.questions.map((q) => q.cost));
            return uniqueCosts.size >= costs.length;
        });
        const chosen: QuestionTheme[] = suitable.slice(0, count);
        if (chosen.length < count) {
            const rest = pool.filter((t) => !chosen.includes(t));
            chosen.push(...rest.slice(0, count - chosen.length));
        }
        return chosen;
    };

    const firstSource = pickThemes(allThemes, 6, [100, 200, 300, 400, 500]);
    const remainingAfterFirst = allThemes.filter((t) => !firstSource.includes(t));
    const secondSource = pickThemes(remainingAfterFirst, 6, [200, 400, 600, 800, 1000]);
    const reserve = allThemes.filter((t) => !firstSource.includes(t) && !secondSource.includes(t));

    const specials: { [questionId: number]: SpecialData } = {};

    const processRound = (
        themes: QuestionTheme[],
        costs: number[],
        otherThemes: QuestionTheme[],
    ) => {
        const round = themes.map((t) => ({
            ...t,
            questions: costs.map((c) => ({
                ...(t.questions.find((q) => q.cost === c) || t.questions[0]),
            })),
        }));

        const allIds: number[] = [];
        round.forEach((t) => t.questions.forEach((q) => allIds.push(q.id)));
        const shuffledIds = shuffle(allIds);

        shuffledIds.slice(0, 2).forEach((id) => {
            const secretTheme = reserve.pop() || shuffle(otherThemes)[0];
            specials[id] = {
                type: "cat",
                secretThemeName: secretTheme.name,
                secretThemeNameEn: secretTheme.nameEn,
                secretQuestion:
                    secretTheme.questions[
                        Math.floor(Math.random() * secretTheme.questions.length)
                    ],
            };
        });

        shuffledIds.slice(2, 4).forEach((id) => {
            specials[id] = { type: "auction" };
        });

        return round;
    };

    const themesFirstRound = processRound(
        firstSource,
        [100, 200, 300, 400, 500],
        secondSource,
    );
    const themesSecondRound = processRound(
        secondSource,
        [200, 400, 600, 800, 1000],
        firstSource,
    );

    return {
        themesFirstRound,
        themesSecondRound,
        finalTheme: reserve[0] || allThemes[allThemes.length - 1],
        specials,
    };
}

const normalize = (str: string) =>
    str.toLowerCase().trim().replace(/ё/g, "е").replace(/\s+/g, " ");

// checkAnswer была написана с помощью ИИ, особенно функция для расстояния Левенштейна
export function checkAnswer(
    userAnswer: string,
    correctAnswer: string,
    aliases: string[] = [],
): boolean {
    const u = normalize(userAnswer);
    const allCorrect = [correctAnswer, ...aliases].map(normalize);

    if (u.length < 2) return false;

    for (const c of allCorrect) {
        if (u === c) return true;

        if (c.length <= 3) continue;

        if (c.includes(u) && u.length / c.length >= 0.6) return true;
        if (u.includes(c)) return true;

        const dist = levenshtein(u, c);
        if (dist <= 2 && dist / Math.max(u.length, c.length) < 0.2) return true;
    }

    return false;
}

function levenshtein(a: string, b: string): number {
    const dp = Array.from({ length: a.length + 1 }, (_, i) =>
        Array.from({ length: b.length + 1 }, (_, j) =>
            i === 0 ? j : j === 0 ? i : 0,
        ),
    );
    for (let i = 1; i <= a.length; i++)
        for (let j = 1; j <= b.length; j++)
            dp[i][j] =
                a[i - 1] === b[j - 1]
                    ? dp[i - 1][j - 1]
                    : 1 +
                      Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    return dp[a.length][b.length];
}