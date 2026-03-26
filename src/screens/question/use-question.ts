import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useLocale } from "@/lib/use-locale";
import { type Question } from "@/lib/types";
import { type TimerHandle } from "@/components/timer";
import useGameStore from "@/stores/gameStore";

export function useQuestion(
  question: Question,
  isFinal: boolean | undefined,
  chosedPlayer: number,
  onQuestionClose?: () => void,
  onUpdateQuestion?: (q: Question) => void,
) {
  const {
    answerQuestion,
    players,
    setCurrentPlayer,
    answeredPlayers,
    addAnsweredPlayer,
    clearAnsweredPlayers,
    currentPlayer,
    markQuestionAnswered,
    setFinalAnswer,
    specials,
    sessionAnswers,
    setSessionAnswer,
    clearSessionAnswers,
    devMode,
  } = useGameStore();

  const { t } = useTranslation();
  const { pick } = useLocale();

  const specialData = specials[question.id];
  const inputRef = useRef<HTMLInputElement>(null);
  const prevPlayer = useRef(chosedPlayer);
  useEffect(() => {
    prevPlayer.current = chosedPlayer;
  }, [chosedPlayer]);
  const timerRef = useRef<TimerHandle>(null);

  const [answer, setAnswer] = useState("");
  const [rightAnswer, setRightAnswer] = useState<boolean | null>(null);
  const [isClosing, setIsClosing] = useState(true);
  const [timerEnds, setTimerEnds] = useState(false);
  const [specialAlertOpen, setSpecialAlertOpen] = useState(
    specialData?.type === "cat" || specialData?.type === "auction",
  );

  const showQuestion = !(rightAnswer !== null || timerEnds || specialAlertOpen);

  const handleAnswer = useCallback(
    (fromTimer?: boolean) => {
      if (answer.trim() === "" && !fromTimer) {
        toast.error(t("question.errors.emptyAnswer"));
        return;
      }
      if (isFinal) {
        toast.info(
          fromTimer
            ? t("question.info.timeUp")
            : t("question.info.answerAccepted"),
        );
        setFinalAnswer(currentPlayer ?? -1, answer);
        handleAlertClose();
        return;
      }
      const isLastPlayer = answeredPlayers.length + 1 === players.length;
      const isAnswerCorrect = answerQuestion(
        currentPlayer ?? -1,
        question,
        answer ?? t("question.errors.emptyAnswer"),
        isLastPlayer,
        question.cost,
      );

      setSessionAnswer(currentPlayer ?? -1, isAnswerCorrect);

      if (isAnswerCorrect) {
        setRightAnswer(true);
      } else {
        if (isLastPlayer || specialData) {
          clearAnsweredPlayers();
          if (!specialData) {
            setCurrentPlayer(prevPlayer.current);
          }
          setRightAnswer(false);
        } else {
          toast.info(t("question.errors.wrongAnswer"));
          setAnswer("");
          addAnsweredPlayer(currentPlayer ?? -1);
          setCurrentPlayer(null);
          timerRef.current?.show();
        }
      }
    },
    [
      answer,
      question,
      currentPlayer,
      answeredPlayers,
      players,
      isFinal,
      specialData,
      t,
    ],
  );

  const handleAlertClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      setRightAnswer(null);
      setIsClosing(false);
      onQuestionClose?.();
    }, 100);
  }, [onQuestionClose]);

  const onSpecialClose = useCallback(() => {
    setSpecialAlertOpen(false);
    if (specialData) {
      timerRef.current?.start();
    }
  }, [specialData]);

  const handleNonFinalTimeout = useCallback(() => {
    setCurrentPlayer(prevPlayer.current);
    markQuestionAnswered(question.id);
    setTimerEnds(true);
  }, [markQuestionAnswered, question.id, setCurrentPlayer, setTimerEnds]);

  const handleBetSelected = useCallback(
    (bet: number) => {
      if (onUpdateQuestion) {
        onUpdateQuestion({ ...question, cost: bet });
      }
    },
    [question, onUpdateQuestion],
  );

  const handleCatBetSelected = useCallback(
    (bet: number) => {
      if (onUpdateQuestion && specialData?.secretQuestion) {
        onUpdateQuestion({
          ...question,
          cost: bet,
          text: specialData.secretQuestion.text,
          textEn: specialData.secretQuestion.textEn,
          correctAnswer: specialData.secretQuestion.correctAnswer,
          correctAnswerEn: specialData.secretQuestion.correctAnswerEn,
          aliases: specialData.secretQuestion.aliases,
          aliasesEn: specialData.secretQuestion.aliasesEn,
        });
      }
    },
    [question, onUpdateQuestion, specialData],
  );

  useEffect(() => {
    setAnswer("");
    setRightAnswer(null);
    setTimerEnds(false);
    clearSessionAnswers();
  }, [question.id]);

  useEffect(() => {
    if (currentPlayer) {
      inputRef.current?.focus();
      setAnswer("");
    }
  }, [currentPlayer]);

  useEffect(() => {
    setTimeout(() => {
      setIsClosing(false);
      if (!specialData) {
        timerRef.current?.start();
      }
    }, 300);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!currentPlayer) {
        const pressedPlayer = players.find(
          (pl) => pl.key.toLowerCase() === e.key.toLowerCase(),
        );
        if (pressedPlayer && !answeredPlayers.includes(pressedPlayer.id)) {
          setCurrentPlayer(pressedPlayer.id);
          timerRef.current?.hide();
          e.preventDefault();
        }
      } else {
        if (e.key === "Enter") {
          handleAnswer();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleAnswer, currentPlayer, players, answeredPlayers, specialData]);

  const questionText =
    specialData?.type === "cat" && !currentPlayer && !answer
      ? `${t("question.catTheme")} ${pick(specialData.secretThemeName, specialData.secretThemeNameEn || specialData.secretThemeName)}`
      : pick(question.text, question.textEn);

  const activePlayer = players.find((p) => p.id === currentPlayer);

  return {
    answer,
    setAnswer,
    rightAnswer,
    isClosing,
    timerEnds,
    setTimerEnds,
    specialAlertOpen,
    showQuestion,
    questionText,
    activePlayer,
    currentPlayer,
    specialData,
    sessionAnswers,
    devMode,
    inputRef,
    timerRef,
    handleAnswer,
    handleAlertClose,
    onSpecialClose,
    handleBetSelected,
    handleCatBetSelected,
    handleNonFinalTimeout,
    markQuestionAnswered,
  };
}
