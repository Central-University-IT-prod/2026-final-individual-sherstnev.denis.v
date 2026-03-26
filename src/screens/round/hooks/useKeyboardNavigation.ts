import { useEffect, useRef, useState } from "react";
import type { Question, QuestionTheme } from "@/lib/types";

interface UseKeyboardNavigationProps {
  themes: QuestionTheme[];
  answeredQuestions: number[];
  currentQuestion: Question | null;
  onQuestionSelect: (question: Question, theme: QuestionTheme) => void;
}

export function useKeyboardNavigation({
  themes,
  answeredQuestions,
  currentQuestion,
  onQuestionSelect,
}: UseKeyboardNavigationProps) {
  const findFirstRowWithQuestions = () =>
    themes.findIndex((t) => (t.questions?.length ?? 0) > 0);

  const [rowIndexSelected, setRowIndexSelected] = useState(() => {
    const idx = findFirstRowWithQuestions();
    return idx >= 0 ? idx : 0;
  });

  const [colIndexSelected, setColIndexSelected] = useState(0);

  const selectionRef = useRef({ row: rowIndexSelected, col: colIndexSelected });

  useEffect(() => {
    selectionRef.current = { row: rowIndexSelected, col: colIndexSelected };
  }, [rowIndexSelected, colIndexSelected]);

  useEffect(() => {
    const first = findFirstRowWithQuestions();
    if (first >= 0) {
      setRowIndexSelected(first);
      const qCount = themes[first]?.questions.length ?? 0;
      setColIndexSelected((prev) => Math.min(prev, Math.max(0, qCount - 1)));
    }
  }, [themes]);

  useEffect(() => {
    function keyDownHandler(e: KeyboardEvent) {
      const { row, col } = selectionRef.current;
      const arrowSelectedQuestion = themes[row]?.questions[col];

      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        if (e.key === "ArrowLeft") {
          if (col > 0) setColIndexSelected(col - 1);
        } else if (e.key === "ArrowRight") {
          const questionCount = themes[row]?.questions.length ?? 0;
          if (col < questionCount - 1) setColIndexSelected(col + 1);
        } else if (e.key === "ArrowUp") {
          let r = row - 1;
          while (r >= 0 && (themes[r]?.questions.length ?? 0) === 0) r -= 1;
          if (r >= 0 && r !== row) {
            const newQCount = themes[r]?.questions.length ?? 0;
            setRowIndexSelected(r);
            setColIndexSelected((prev) => Math.min(prev, Math.max(0, newQCount - 1)));
          }
        } else if (e.key === "ArrowDown") {
          let r = row + 1;
          while (r < themes.length && (themes[r]?.questions.length ?? 0) === 0) r += 1;
          if (r < themes.length && r !== row) {
            const newQCount = themes[r]?.questions.length ?? 0;
            setRowIndexSelected(r);
            setColIndexSelected((prev) => Math.min(prev, Math.max(0, newQCount - 1)));
          }
        }
      } else if (
        e.key === "Enter" &&
        arrowSelectedQuestion &&
        !answeredQuestions.includes(arrowSelectedQuestion.id) &&
        !currentQuestion
      ) {
        onQuestionSelect(arrowSelectedQuestion, themes[row]);
      }
    }

    document.addEventListener("keydown", keyDownHandler);
    return () => {
      document.removeEventListener("keydown", keyDownHandler);
    };
  }, [themes, currentQuestion, answeredQuestions, onQuestionSelect]);

  return {
    rowIndexSelected,
    colIndexSelected,
    arrowSelectedQuestion: themes[rowIndexSelected]?.questions[colIndexSelected],
  };
}
