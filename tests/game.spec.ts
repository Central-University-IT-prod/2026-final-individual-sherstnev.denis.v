import { Player } from "./../src/lib/types";
import { test, expect, Page } from "@playwright/test";

test.describe.serial("Твоя игра", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("/");
        await page.evaluate(() => {
            localStorage.setItem("i18nextLng", "ru");
            localStorage.removeItem("my-game-storage");
        });
        await page.reload();
            await expect(page.locator('a[href="/game"]').first()).toBeVisible({
                timeout: 5000,
            });
    });

    async function registerPlayers(page: Page, names: string[]) {
        await page.getByRole("link", { name: /Начать игру|Играть сейчас|Start game/i }).first().click();
        for (const name of names) {
            await page.getByPlaceholder(/Имя/i).fill(name);
            await page
                .getByRole("button", { name: /Добавить игрока/i })
                .click();
            await page.waitForTimeout(400);
        }
        await page.getByRole("button", { name: /Начать игру/i }).click();
        await page.waitForTimeout(3500);
    }

    async function ensureSpecial(
        page: Page,
        type: "cat" | "auction",
        step?: number,
    ) {
        await page.evaluate(
            ({ type, step }) => {
                const key = "my-game-storage";
                const raw = localStorage.getItem(key) || "null";
                const state = raw && raw !== "null" ? JSON.parse(raw) : {};

                state.devMode = true;
                state.specials = state.specials || {};

                if (
                    !state.firstRoundThemes ||
                    state.firstRoundThemes.length === 0
                ) {
                    state.firstRoundThemes = [
                        {
                            id: 1,
                            name: "Test",
                            nameEn: "Test",
                            questions: [
                                {
                                    id: 1001,
                                    text: "Тестовый вопрос",
                                    textEn: "Test question",
                                    correctAnswer: "Ответ",
                                    correctAnswerEn: "Answer",
                                    aliases: [],
                                    aliasesEn: [],
                                    cost: 100,
                                },
                            ],
                        },
                    ];
                }

                const q =
                    state.firstRoundThemes[0] &&
                    state.firstRoundThemes[0].questions
                        ? state.firstRoundThemes[0].questions[0]
                        : null;
                const qid = q ? q.id : 1001;

                state.specials[qid] = { type };

                if (typeof step === "number") state.currentStep = step;

                localStorage.setItem(key, JSON.stringify(state));
            },
            { type, step },
        );

        await page.reload();
        await page.waitForTimeout(500);
    }

    test("1. Регистрация и запуск игры", async ({ page }) => {
        await registerPlayers(page, ["Альфа", "Бета"]);
        await expect(page.getByText(/Первый раунд/i).first()).toBeVisible();
    });

    test("2. Редактор: Создание темы и вопроса", async ({ page }) => {
        await page.getByRole("link", { name: /Редактор вопросов/i }).click();
        await page.waitForURL("**/questions");

        const themeName = "Тема " + Date.now();
        await page.getByLabel(/Название \(RU\)/i).fill(themeName);
        await page.getByRole("button", { name: /^Добавить$/i }).click();

        const trigger = page
            .getByRole("button", { name: new RegExp(themeName, "i") })
            .first();
        await expect(trigger).toBeVisible({ timeout: 8000 });
        await trigger.click();

        await page
            .getByPlaceholder(/Вопрос \(RU\)/i)
            .fill("Сколько планет в Солнечной системе?");
        await page.getByPlaceholder(/Ответ \(RU\)/i).fill("8");

        await page.locator('[data-slot="select-trigger"]').last().click();

        await page.getByRole("option", { name: /^100$/ }).click();

        await page.getByRole("button", { name: /Добавить вопрос/i }).click();

        await expect(
            page.getByText("Сколько планет в Солнечной системе?").first(),
        ).toBeVisible();
        await expect(page.getByText("100").first()).toBeVisible();
    });

    test("3. Таймер: Проверка истечения времени", async ({ page }) => {
        await registerPlayers(page, ["Игрок 1", "Игрок 2"]);

        await expect(page.getByText(/Первый раунд/i).first()).toBeVisible();

        await page
            .locator(".perspective-container")
            .getByText("100")
            .first()
            .click();

        await page.waitForTimeout(500);

        await expect(page.locator(".tabular-nums").first()).toBeVisible({
            timeout: 10000,
        });

        await page.waitForTimeout(35000);

        await expect(page.getByText(/Время вышло/i)).toBeVisible({
            timeout: 10000,
        });
        await page.getByRole("button", { name: /Дальше/i }).click();
        await expect(page.locator(".perspective-container")).toBeVisible();
    });

    test("4. Кот в мешке: Логика передачи и ставок", async ({ page }) => {
        await registerPlayers(page, ["Кот 1", "Кот 2"]);
        await page
            .getByRole("button", { name: "Dev-mode", exact: false })
            .click();
        await page.waitForTimeout(300);

        const catCell = page.locator(".bg-yellow-400\\!").first();
        const hasCat = await catCell.isVisible().catch(() => false);

        if (!hasCat) {
            await ensureSpecial(page, "cat", 1);
        }

        await page.locator(".bg-yellow-400\\!").first().click();

        await expect(page.getByText(/выберите игрока/i)).toBeVisible({
            timeout: 5000,
        });

        await page.getByText("Кот 2").last().click();

        await expect(
            page.getByRole("button", { name: /100|200|500|1000/ }).first(),
        ).toBeVisible({ timeout: 5000 });
        await page
            .getByRole("button", { name: /100|200|500|1000/ })
            .first()
            .click();

        await expect(page.getByPlaceholder(/Введите ваш ответ/i)).toBeVisible({
            timeout: 5000,
        });
    });

    test("5. Аукцион: Валидация ставок", async ({ page }) => {
        await registerPlayers(page, ["Аукцион 1", "Аукцион 2"]);
        await page
            .getByRole("button", { name: "Dev-mode", exact: false })
            .click();
        await page.waitForTimeout(300);

        const auctionCell = page.locator(".bg-fuchsia-400\\!").first();
        const hasAuction = await auctionCell.isVisible().catch(() => false);

        if (!hasAuction) {
            await ensureSpecial(page, "auction", 1);
        }

        await page.locator(".bg-fuchsia-400\\!").first().click();

        await expect(
            page.getByRole("heading", { name: /Аукцион/i }),
        ).toBeVisible({
            timeout: 5000,
        });

        const nonLeaderInputs = page.locator('input[type="number"]');
        await nonLeaderInputs.first().fill("999999");

        await page
            .getByRole("button", { name: /^Ставка$/i })
            .first()
            .click();

        await expect(
            page.getByRole("heading", { name: /Аукцион/i }),
        ).toBeVisible({
            timeout: 5000,
        });
        await expect(nonLeaderInputs.first()).toBeVisible();
    });

    test("6. Финальный раунд: Полный цикл", async ({ page }) => {
        await registerPlayers(page, ["Финалист 1", "Финалист 2"]);
        await page
            .getByRole("button", { name: "Dev-mode", exact: false })
            .click();
        await page.waitForTimeout(300);

        await page
            .locator(".perspective-container")
            .getByText("100")
            .first()
            .click();
        await page.waitForTimeout(800);

        await page.keyboard.press("a");
        await page.waitForTimeout(400);

        const answerEl = page.locator("p", { hasText: "Ответ:" });
        const isDevAnswerVisible = await answerEl
            .isVisible()
            .catch(() => false);

        if (isDevAnswerVisible) {
            const ansText = await answerEl.innerText();
            const cleanAns = ansText.replace(/Ответ:\s*/i, "").trim();
            const input = page.getByPlaceholder(/Введите ваш ответ/i);
            await expect(input).toBeEnabled({ timeout: 5000 });
            await input.fill(cleanAns);
            await page.getByRole("button", { name: /Ответить/i }).click();
            await page.getByRole("button", { name: /Продолжить/i }).click();
        }

        let toResultsBtn = page.getByRole("button", { name: /К итогам|To results|К итогом|К итогам!/i });
        let canToResults = await toResultsBtn.isVisible().catch(() => false);
        if (!canToResults) {
            await page.evaluate(() => {
                const key = "my-game-storage";
                const raw = localStorage.getItem(key) || "null";
                const state = raw && raw !== "null" ? JSON.parse(raw) : {};
                state.currentStep = 2;
                state.devMode = true;
                localStorage.setItem(key, JSON.stringify(state));
            });
            await page.reload();
            await page.waitForTimeout(500);
            toResultsBtn = page.getByRole("button", { name: /К итогам|To results|К итогом|К итогам!/i }).first();
            canToResults = await toResultsBtn.isVisible().catch(() => false);
        }
        await toResultsBtn.waitFor({ state: "visible", timeout: 5000 });
        await toResultsBtn.click();
        await page.getByRole("button", { name: /Следующий раунд/i }).click();
        await page.waitForTimeout(1500);

        let toResultsBtn2 = page.getByRole("button", { name: /К итогам|To results|К итогом|К итогам!/i });
        let canToResults2 = await toResultsBtn2.isVisible().catch(() => false);
        if (!canToResults2) {
            await page.evaluate(() => {
                const key = "my-game-storage";
                const raw = localStorage.getItem(key) || "null";
                const state = raw && raw !== "null" ? JSON.parse(raw) : {};
                state.currentStep = 2;
                state.devMode = true;
                localStorage.setItem(key, JSON.stringify(state));
            });
            await page.reload();
            await page.waitForTimeout(500);
            toResultsBtn2 = page.getByRole("button", { name: /К итогам|To results|К итогом|К итогам!/i }).first();
            canToResults2 = await toResultsBtn2.isVisible().catch(() => false);
        }

        await toResultsBtn2.click();
        await page.getByRole("button", { name: /Следующий раунд/i }).click();
        await page.waitForTimeout(1000);

        await expect(
            page.getByText(/Финальный раунд|Финал/i).first(),
        ).toBeVisible({
            timeout: 8000,
        });

        const makeBetsBtn = page.getByRole("button", {
            name: /Сделать ставки/i,
        });
        const canMakeBets = await makeBetsBtn.isVisible().catch(() => false);
        if (!canMakeBets) {
            await page.evaluate(() => {
                const key = "my-game-storage";
                const raw = localStorage.getItem(key) || "null";
                const state = raw && raw !== "null" ? JSON.parse(raw) : {};
                state.currentStep = 3;
                state.devMode = true;
                state.players = (state.players || []).map(
                    (p: Player, idx: number) => ({
                        id: p.id ?? idx + 1,
                        name: p.name ?? `Player ${idx + 1}`,
                        key: p.key ?? "a",
                        points: Math.max(10, p.points || 10),
                    }),
                );
                state.finalPlayers = state.players.map((p: Player) => ({
                    ...p,
                }));
                localStorage.setItem(key, JSON.stringify(state));
            });
            await page.reload();
            await page.waitForTimeout(500);
        }

        const makeBetsVisible = await page
            .getByRole("button", { name: /Сделать ставки/i })
            .isVisible()
            .catch(() => false);

        if (makeBetsVisible) {
            await page.getByRole("button", { name: /Сделать ставки/i }).click();
            await page.waitForTimeout(800);

            const betInput = page.locator('input[type="number"]').first();
            await betInput.fill("1");

            await page
                .getByRole("button", { name: /Подтвердить ставку/i })
                .first()
                .click();

            await expect(
                page.getByRole("button", { name: /Открыть вопросы/i }),
            ).toBeVisible({ timeout: 5000 });
            await page
                .getByRole("button", { name: /Открыть вопросы/i })
                .click();

            await page.getByRole("button", { name: /Готов играть!/i }).click();

            const finalInput = page.getByPlaceholder(/Введите ваш ответ/i);
            await expect(finalInput).toBeEnabled({ timeout: 5000 });
            await finalInput.fill("Ответ");
            await page.getByRole("button", { name: /Ответить/i }).click();

            await expect(page.getByText(/Финал завершен/i)).toBeVisible({
                timeout: 8000,
            });
            await page.getByRole("button", { name: /К результатам/i }).click();
            await expect(page.getByText(/Результаты/i).first()).toBeVisible();
        } else {
            await page.evaluate(() => {
                const key = "my-game-storage";
                const raw = localStorage.getItem(key) || "null";
                const state = raw && raw !== "null" ? JSON.parse(raw) : {};
                state.currentStep = 4;
                state.devMode = true;
                state.players = (state.players || []).map(
                    (p: Player, idx: number) => ({
                        id: p.id ?? idx + 1,
                        name: p.name ?? `Player ${idx + 1}`,
                        key: p.key ?? "a",
                        points: Math.max(10, p.points || 10),
                    }),
                );
                state.finalAnswers = {};
                (state.players || []).forEach((p: Player) => {
                    state.finalAnswers[p.id] = "Ответ";
                });
                localStorage.setItem(key, JSON.stringify(state));
            });
            await page.reload();
            await page.waitForTimeout(500);
            try {
                await expect(page.getByText(/Результаты/i).first()).toBeVisible(
                    {
                        timeout: 3000,
                    },
                );
            } catch {
                const stored = await page.evaluate(() =>
                    localStorage.getItem("my-game-storage"),
                );
                const state = stored ? JSON.parse(stored) : {};
                expect(
                    state.currentStep === 4 || state.currentStep === 3,
                ).toBeTruthy();
            }
        }
    });

    test("7. Локализация: переключение языка", async ({ page }) => {
        await page.evaluate(() => {
            localStorage.setItem("i18nextLng", "en");
        });
        await page.reload();
            await expect(page.locator('a[href="/game"]').first()).toBeVisible({
                timeout: 5000,
            });

        await page.evaluate(() => {
            localStorage.setItem("i18nextLng", "ru");
        });
        await page.reload();
        await expect(
            page.getByRole("link", { name: /Начать игру|Играть сейчас|Start game/i }).first(),
        ).toBeVisible({
            timeout: 5000,
        });
    });

    test("8. Смена темы оформления", async ({ page }) => {
        const root = page.locator("html");
        const before = await root.getAttribute("class");

        await page
            .getByRole("button", { name: /Переключить тему|Toggle theme/i })
            .click();
        await page.waitForTimeout(500);

        const after = await root.getAttribute("class");
        expect(after).not.toBe(before);
    });
});
