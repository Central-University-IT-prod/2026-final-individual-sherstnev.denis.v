import { TableCell } from "@/components/ui/table";
import { type Question, type QuestionTheme, type SpecialData } from "@/lib/types";

interface QuestionCellProps {
  question?: Question;
  theme: QuestionTheme;
  isAnswered: boolean;
  isSelected: boolean;
  special?: SpecialData;
  devMode: boolean;
  someAnswered: boolean;
  animDelay: string;
  onClick: (q: Question, theme: QuestionTheme) => void;
}

export function QuestionCell({
  question,
  theme,
  isAnswered,
  isSelected,
  special,
  devMode,
  someAnswered,
  animDelay,
  onClick,
}: QuestionCellProps) {
  if (!question) {
    return (
      <TableCell className="p-0">
        <div className="h-12 w-full" />
      </TableCell>
    );
  }
  if (isAnswered) {
    return (
      <TableCell className="p-0">
        <div
          className={`h-12 w-full ${isSelected ? "ring-2 ring-primary ring-inset" : ""}`}
        />
      </TableCell>
    );
  }

  return (
    <TableCell
      className="p-0 align-middle"
      onClick={() => onClick(question, theme)}
    >
      <div
        style={{
          animationDelay: animDelay,
        }}
        className={`
          h-12 flex items-center justify-center
          cursor-pointer
          transition-transform duration-200
          ring-0
          ring-primary ring-inset
          hover:ring-2
          ${
            someAnswered
              ? "opacity-100"
              : "opacity-0 animate-tv-reveal glassy-look"
          }
          ${isSelected ? "ring-2 z-10 bg-accent/10" : "bg-card/50"}
          ${
            devMode && special
              ? special.type === "cat"
                ? "bg-yellow-400! text-black"
                : "bg-fuchsia-400! text-black"
              : ""
          }
        `}
      >
        <span>{question.cost}</span>
      </div>
    </TableCell>
  );
}
