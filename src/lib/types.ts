export interface QuestionTheme {
  id: number;
  name: string;
  nameEn: string;
  questions: Question[];
}

export interface Question {
  id: number;
  text: string;
  textEn: string;
  correctAnswer: string;
  correctAnswerEn: string;
  aliases?: string[];
  aliasesEn?: string[];
  cost: number;
}

export interface Player {
  id: number;
  name: string;
  key: string;
  points: number;
}

export interface SpecialData {
  type: "cat" | "auction";
  secretThemeName?: string;
  secretThemeNameEn?: string;
  secretQuestion?: Question;
}
