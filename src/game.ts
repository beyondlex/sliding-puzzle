import type { Board, Difficulty } from "./types";

export class GameEngine {
  public board: Board;
  public size: Difficulty;
  public moves: number = 0;
  private emptyPos: { r: number; c: number };

  constructor(size: Difficulty) {
    this.size = size;
    this.board = this.createEmptyBoard(size);
    this.emptyPos = { r: 0, c: 0 };
    this.shuffle();
  }

  private createEmptyBoard(size: Difficulty): Board {
    const board: Board = [];
    for (let r = 0; r < size; r++) {
      board[r] = [];
      for (let c = 0; c < size; c++) {
        board[r][c] = null;
      }
    }
    return board;
  }

  private shuffle() {
    const size = this.size;
    const tiles: number[] = [];
    for (let i = 1; i < size * size; i++) {
      tiles.push(i);
    }

    let tileIdx = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (tileIdx < tiles.length) {
          this.board[r][c] = tiles[tileIdx++];
        } else {
          this.emptyPos = { r, c };
        }
      }
    }

    for (let i = 0; i < 200; i++) {
      const moves = this.getValidMoves();
      const move = moves[Math.floor(Math.random() * moves.length)];
      this.swap(this.emptyPos.r, this.emptyPos.c, move.r, move.c);
    }
  }

  private getValidMoves() {
    const moves = [];
    const directions = [
      { r: -1, c: 0 },
      { r: 1, c: 0 },
      { r: 0, c: -1 },
      { r: 0, c: 1 },
    ];

    for (const dir of directions) {
      const nr = this.emptyPos.r + dir.r;
      const nc = this.emptyPos.c + dir.c;
      if (nr >= 0 && nr < this.size && nc >= 0 && nc < this.size) {
        moves.push({ r: nr, c: nc });
      }
    }
    return moves;
  }

  private swap(r1: number, c1: number, r2: number, c2: number) {
    const temp = this.board[r1][c1];
    this.board[r1][c1] = this.board[r2][c2];
    this.board[r2][c2] = temp;
    this.emptyPos = { r: r2, c: c2 };
  }

  public tryMove(r: number, c: number): boolean {
    const dr = Math.abs(this.emptyPos.r - r);
    const dc = Math.abs(this.emptyPos.c - c);

    if ((dr === 1 && dc === 0) || (dr === 0 && dc === 1)) {
      this.swap(this.emptyPos.r, this.emptyPos.c, r, c);
      return true;
    }
    return false;
  }

  public checkWin(): boolean {
    const size = this.size;
    let expectedValue = 1;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (r === size - 1 && c === size - 1) {
          return this.board[r][c] === null;
        }
        if (this.board[r][c] !== expectedValue) {
          return false;
        }
        expectedValue++;
      }
    }
    return true;
  }
}
