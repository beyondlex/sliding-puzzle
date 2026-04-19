export type TileValue = number | null;

export type Board = TileValue[][];

export type Difficulty = 3 | 4;

export interface GameState {
  board: Board;
  size: Difficulty;
  moves: number;
  isWon: boolean;
}
