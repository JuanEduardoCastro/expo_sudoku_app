import { Board } from "@/app/Game";

const sharesUnit = (rowA: number, colA: number, rowB: number, colB: number) =>
  rowA === rowB ||
  colA === colB ||
  (Math.floor(rowA / 3) === Math.floor(rowB / 3) && Math.floor(colA / 3) === Math.floor(colB / 3));

export const toggleNote = (board: Board, row: number, col: number, number: number): Board =>
  board.map((cells, r) =>
    cells.map((cell, c) => {
      if (r !== row || c !== col || cell.value !== null) return cell;

      const notes = cell.notes ?? [];
      return {
        ...cell,
        notes: notes.includes(number)
          ? notes.filter((n) => n !== number)
          : [...notes, number].sort((a, b) => a - b),
      };
    }),
  );

export const clearNotesAfterPlacement = (
  board: Board,
  row: number,
  col: number,
  number: number,
): Board =>
  board.map((cells, r) =>
    cells.map((cell, c) => {
      if (!cell.notes?.length) return cell;
      if (r === row && c === col) return { ...cell, notes: [] };
      if (!cell.notes.includes(number) || !sharesUnit(r, c, row, col)) return cell;
      return { ...cell, notes: cell.notes.filter((n) => n !== number) };
    }),
  );
