import { Board } from "@/app/Game";
import { clearNotesAfterPlacement, toggleNote } from "@/utils/notes";

const emptyBoard = (): Board =>
  Array.from({ length: 9 }, (_, row) =>
    Array.from({ length: 9 }, (_, col) => ({ row, col, value: null, editable: true })),
  );

describe("toggleNote", () => {
  it("adds notes in order and removes a repeated one", () => {
    let board = toggleNote(emptyBoard(), 0, 0, 7);
    board = toggleNote(board, 0, 0, 2);
    expect(board[0][0].notes).toEqual([2, 7]);

    board = toggleNote(board, 0, 0, 7);
    expect(board[0][0].notes).toEqual([2]);
  });

  it("ignores filled cells and doesn't change the original board", () => {
    const board = emptyBoard();
    board[0][0] = { ...board[0][0], value: 5, editable: false };

    expect(toggleNote(board, 0, 0, 3)[0][0].notes).toBeUndefined();

    toggleNote(board, 1, 1, 3);
    expect(board[1][1].notes).toBeUndefined();
  });
});

describe("clearNotesAfterPlacement", () => {
  it("empties the cell and removes the number from its row, column and box only", () => {
    const board = emptyBoard();
    const noted: [number, number][] = [
      [4, 4], // the placed cell
      [4, 0], // same row
      [0, 4], // same column
      [3, 3], // same box
      [0, 0], // unrelated
    ];
    noted.forEach(([row, col]) => {
      board[row][col] = { ...board[row][col], notes: [5, 6] };
    });

    const result = clearNotesAfterPlacement(board, 4, 4, 5);

    expect(result[4][4].notes).toEqual([]);
    expect(result[4][0].notes).toEqual([6]);
    expect(result[0][4].notes).toEqual([6]);
    expect(result[3][3].notes).toEqual([6]);
    expect(result[0][0].notes).toEqual([5, 6]);
  });
});
