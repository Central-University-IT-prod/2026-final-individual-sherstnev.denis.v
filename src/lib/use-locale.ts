import { useTranslation } from "react-i18next";

/**
 * Hook for consistent locale detection across the app.
 * Replaces repetitive `i18n.language === "en" ? x : y` patterns.
 */
export function useLocale() {
    const { i18n } = useTranslation();
    const isEn = i18n.language?.startsWith("en") ?? false;

    /**
     * Picks between a Russian and English value based on the current language.
     * @param ru - Value to use when language is Russian (or any non-English)
     * @param en - Value to use when language is English
     */
    function pick<T>(ru: T, en: T): T {
        return isEn ? en : ru;
    }

    return { isEn, pick };
}
