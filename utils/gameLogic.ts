import { Board } from "@/app/Game";

const createBoard = (): Board => {
  return Array.from({ length: 9 }, (_, row) =>
    Array.from({ length: 9 }, (_, col) => ({
      row,
      col,
      value: null,
      editable: true,
    })),
  );
};

function solvedBoard(board: Board, row = 0, col = 0, random: () => number = Math.random): boolean {
  if (row === 9) {
    return true;
  }

  if (col === 9) {
    return solvedBoard(board, row + 1, 0, random);
  }

  if (board[row]?.[col]?.value !== null) {
    return solvedBoard(board, row, col + 1, random);
  }

  const numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], random);
  for (const num of numbers) {
    if (isValid(board, row, col, num)) {
      board[row][col].value = num;
      board[row][col].editable = false;
      if (solvedBoard(board, row, col + 1, random)) {
        return true;
      }
      board[row][col].value = null;
      board[row][col].editable = true;
    }
  }
  return false;
}

export const countSolutions = (board: Board, row = 0, col = 0, count = { n: 0 }): number => {
  if (count.n > 1) return count.n;

  if (row === 9) {
    count.n++;
    return count.n;
  }

  if (col === 9) return countSolutions(board, row + 1, 0, count);

  if (board[row]?.[col]?.value !== null) {
    return countSolutions(board, row, col + 1, count);
  }

  for (let num = 1; num <= 9; num++) {
    if (isValid(board, row, col, num)) {
      board[row][col].value = num;
      countSolutions(board, row, col + 1, count);
      board[row][col].value = null;
      if (count.n > 1) break;
    }
  }

  return count.n;
};

export function isValid(board: Board, row: number, col: number, num: number): boolean {
  if (
    !checkRow(board, row, num) ||
    !checkCol(board, col, num) ||
    !checkGrid(board, row, col, num)
  ) {
    return false;
  }

  return true;
}

const shuffle = <T>(array: T[], random: () => number = Math.random): T[] => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [array[i], array[j]] = [array[j]!, array[i]!];
  }

  return array;
};

export type GeneratesBoard = {
  board: Board;
  solution: Board;
};

export const generatesBoard = (
  difficulty: number,
  random: () => number = Math.random,
): GeneratesBoard => {
  const board = createBoard();
  solvedBoard(board, 0, 0, random);

  const solution: Board = JSON.parse(JSON.stringify(board));

  const totalCells = 81;
  const cellsToRemove = Math.floor(totalCells * difficulty);

  const positions: [number, number][] = [];
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      positions.push([row, col]);
    }
  }
  shuffle(positions, random);

  let removedCells = 0;

  for (const [row, col] of positions) {
    if (removedCells >= cellsToRemove) break;

    const backup = board[row][col].value;
    board[row][col].value = null;
    board[row][col].editable = true;

    const boardCopy: Board = board.map((row) => row.map((cell) => ({ ...cell })));

    if (countSolutions(boardCopy) === 1) {
      removedCells++;
    } else {
      board[row][col].value = backup;
      board[row][col].editable = false;
    }
  }

  board.forEach((row) =>
    row.forEach((cell) => {
      cell.given = cell.value !== null;
    }),
  );

  return { board, solution };
};

export function checkGame(board: Board): boolean {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row]?.[col]?.value === null) {
        return false;
      }
    }
  }
  return true;
}

export function checkRow(board: Board, row: number, num: number | null = null): boolean {
  for (let i = 0; i < 9; i++) {
    if (board[row]?.[i]?.value === num) {
      return false;
    }
  }

  return true;
}

export function checkCol(board: Board, col: number, num: number | null = null): boolean {
  for (let i = 0; i < 9; i++) {
    if (board[i]?.[col]?.value === num) {
      return false;
    }
  }

  return true;
}

export function checkGrid(
  board: Board,
  row: number,
  col: number,
  num: number | null = null,
): boolean {
  const startRow = row - (row % 3);
  const startCol = col - (col % 3);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[startRow + i]?.[startCol + j]?.value === num) {
        return false;
      }
    }
  }

  return true;
}

export function checkCell(board: Board, row: number, col: number, num: number | null = null) {
  return board[row]?.[col]?.value ?? null;
}

export const pickStartingNumber = (
  board: Board,
  random: () => number = Math.random,
): number | null => {
  const counts = new Map<number, number>();
  board.forEach((row) =>
    row.forEach((cell) => {
      if (cell.value !== null) counts.set(cell.value, (counts.get(cell.value) ?? 0) + 1);
    }),
  );

  const candidates = [...counts.entries()].filter(([, count]) => count < 9).map(([num]) => num);

  if (candidates.length === 0) return null;
  return candidates[Math.floor(random() * candidates.length)];
};
