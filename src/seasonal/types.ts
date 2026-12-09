export interface GamePanelProps {
  id: string;
  players: string[];
  lang: string;
  seed: number;
  teamMode?: boolean;
  onFinish: (scores: number[]) => void;
}
