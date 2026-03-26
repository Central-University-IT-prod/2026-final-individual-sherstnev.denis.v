export const COST_OPTIONS = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];

export function parseAliases(value: string): string[] {
    return value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
}
