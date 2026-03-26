import { Table, TableRow, TableBody, TableCell } from "@/components/ui/table";
import { type Question, type QuestionTheme, type SpecialData } from "@/lib/types";
import { useLocale } from "@/lib/use-locale";
import { QuestionCell } from "./QuestionCell";

interface QuestionTableProps {
  themes: QuestionTheme[];
  answeredQuestions: number[];
  arrowSelectedQuestion: Question;
  specials: { [questionId: number]: SpecialData };
  devMode: boolean;
  someAnswered: boolean;
  onQuestionClick: (question: Question, theme: QuestionTheme) => void;
}

export function QuestionTable({
  themes,
  answeredQuestions,
  arrowSelectedQuestion,
  specials,
  devMode,
  someAnswered,
  onQuestionClick,
}: QuestionTableProps) {
  const { pick } = useLocale();

  return (
    <Table className="text-md mt-5 perspective-container">
      <TableBody>
        {themes.map((theme, themeIndex) => (
          <TableRow key={theme.id}>
            <TableCell className="p-0">
              <div
                className={`w-full h-full flex items-center px-4 ${
                  someAnswered
                    ? "opacity-100"
                    : "opacity-0 animate-tv-reveal glassy-look"
                }`}
                style={{
                  animationDelay: `${themeIndex * 100 + 500}ms`,
                }}
              >
                {pick(theme.name, theme.nameEn)}
              </div>
            </TableCell>
            {theme.questions.map((q, qIndex) => {
              const special = specials[q.id];
              const isAnswered = answeredQuestions.includes(q.id);
              const isSelected = arrowSelectedQuestion?.id === q.id;
              const animDelay = `${themeIndex * 100 + qIndex * 50 + 500}ms`;

              return (
                <QuestionCell
                  key={q.id}
                  question={q}
                  theme={theme}
                  isAnswered={isAnswered}
                  isSelected={isSelected}
                  special={special}
                  devMode={devMode}
                  someAnswered={someAnswered}
                  animDelay={animDelay}
                  onClick={onQuestionClick}
                />
              );
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
