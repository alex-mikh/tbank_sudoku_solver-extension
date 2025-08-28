// Получает текущее поле судоку с сайта
window.extractSudoku = () => {
  const cells = document.querySelectorAll(".sudoku-board-cell");
  const board = Array(9).fill(0).map(() => Array(9).fill(0));

  cells.forEach(cell => {
    const id = parseInt(cell.getAttribute("data-cell-id"));
    const row = Math.floor(id / 9);
    const col = id % 9;

    const valElement = cell.querySelector("p") || cell.querySelector("input");
    const value = valElement ? parseInt(valElement.textContent || valElement.value) : 0;

    board[row][col] = isNaN(value) ? 0 : value;
  });

  return board;
};