export type ScoreDetailItem = {
  key: string;
  label: string;
  direction: "positive" | "negative";
  points: number;
  triggered: boolean;
  explanation?: string;
};
