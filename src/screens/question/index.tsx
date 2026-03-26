// в этом компоненте ИИ был использован для улучшения дизайна и рефакторинга, так как компонент оказался очень большой

import { type Question } from "@/lib/types";
import { Timer } from "@/components/timer";
import { AnswerAlert } from "@/components/alerts/answer";
import { CatInBagAlert } from "@/components/alerts/cat-in-bag";
import { AuctionAlert } from "@/components/alerts/auction";
import { TimeOutAlert } from "@/components/alerts/time-out";
import { useLocale } from "@/lib/use-locale";
import { useQuestion } from "./use-question";
import { QuestionContent } from "./question-content";

export default function Question({
  question,
  isFinal,
  chosedPlayer,
  onQuestionClose,
  onUpdateQuestion,
}: {
  question: Question;
  isFinal?: boolean;
  chosedPlayer: number;
  onQuestionClose?: () => void;
  onUpdateQuestion?: (q: Question) => void;
}) {
  const { pick } = useLocale();

  const {
    answer,
    setAnswer,
    rightAnswer,
    isClosing,
    timerEnds,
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
  } = useQuestion(
    question,
    isFinal,
    chosedPlayer,
    onQuestionClose,
    onUpdateQuestion,
  );

  return (
    <div className="flex justify-between items-start gap-8">
      {timerEnds && (
        <TimeOutAlert
          correctAnswer={pick(question.correctAnswer, question.correctAnswerEn)}
          onClose={handleAlertClose}
        />
      )}

      {specialData?.type === "cat" && (
        <CatInBagAlert
          theme={pick(
            specialData.secretThemeName ?? "",
            specialData.secretThemeNameEn ?? specialData.secretThemeName ?? "",
          )}
          onClose={onSpecialClose}
          onBetSelected={handleCatBetSelected}
        />
      )}

      {specialData?.type === "auction" && (
        <AuctionAlert
          onClose={onSpecialClose}
          question={question}
          onBetSelected={handleBetSelected}
          onQuestionClose={onQuestionClose}
        />
      )}

      {rightAnswer !== null && (
        <AnswerAlert
          sessionAnswers={sessionAnswers}
          question={question}
          isCorrect={rightAnswer}
          correctAnswer={pick(question.correctAnswer, question.correctAnswerEn)}
          onClose={handleAlertClose}
        />
      )}

      {showQuestion && (
        <QuestionContent
          questionText={questionText}
          devMode={devMode}
          correctAnswer={pick(question.correctAnswer, question.correctAnswerEn)}
          answer={answer}
          setAnswer={setAnswer}
          currentPlayer={currentPlayer}
          activePlayer={activePlayer}
          isClosing={isClosing}
          inputRef={inputRef}
          onSubmit={() => handleAnswer()}
          hasSpecialData={!!specialData}
        />
      )}

      {showQuestion && isFinal ? (
        <Timer
          ref={timerRef}
          duration={60}
          onTimerEnds={() => handleAnswer(true)}
          className="mt-20"
        />
      ) : (
        showQuestion &&
        !isFinal &&
        !currentPlayer && (
          <Timer
            ref={timerRef}
            duration={30}
            onTimerEnds={handleNonFinalTimeout}
          />
        )
      )}
    </div>
  );
}
