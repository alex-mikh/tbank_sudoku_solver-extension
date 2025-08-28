document.getElementById("solve-btn").addEventListener("click", async () => {
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });


  try {
    // Инжектируем inject.js
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["inject.js"]
    });

    // Парсим судоку
    const result = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractSudokuFromPage,
    });

    const originalBoard = result[0].result;
    const boardCopy = JSON.parse(JSON.stringify(originalBoard));
    const solvedBoard = solveSudoku(boardCopy);

    const originalJSON = JSON.stringify(originalBoard);
    const solvedJSON = JSON.stringify(solvedBoard);

    // Вызываем showSolutionOnPage
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: injectSolution,
      args: [solvedJSON, originalJSON],
    });

  } catch (e) {
    console.error("❌ Ошибка выполнения:", e);
    alert("Ошибка при работе с сайтом");
  }
});

function injectSolution(solvedJSON, originalJSON) {
  const solvedBoard = JSON.parse(solvedJSON);
  const originalBoard = JSON.parse(originalJSON);

  if (typeof window.showSolutionOnPage === "function") {
    window.showSolutionOnPage(solvedBoard, originalBoard);
  } else {
    console.error("❌ showSolutionOnPage НЕ найдена!");
  }
}

function extractSudokuFromPage() {
  const cells = document.querySelectorAll(".sudoku-board-cell");
  const board = Array(9).fill(0).map(() => Array(9).fill(0));

  cells.forEach(cell => {
    const id = parseInt(cell.getAttribute("data-cell-id"));
    const row = Math.floor(id / 9);
    const col = id % 9;

    const p = cell.querySelector("p");
    const input = cell.querySelector("input");

    const value = input?.value || p?.textContent || 0;
    board[row][col] = isNaN(parseInt(value)) ? 0 : parseInt(value);
  });

  return board;
}

function isValid(board, row, col, num) {
  for (let x = 0; x < 9; x++) {
    if (
      board[row][x] === num ||
      board[x][col] === num ||
      board[Math.floor(row / 3) * 3 + Math.floor(x / 3)][Math.floor(col / 3) * 3 + (x % 3)] === num
    ) {
      return false;
    }
  }
  return true;
}

function solveSudoku(board) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solveSudoku(board)) return board;
            board[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return board;
}

function injectSolution(solvedJSON, originalJSON) {
  const solvedBoard = JSON.parse(solvedJSON);
  const originalBoard = JSON.parse(originalJSON);

  if (typeof window.showSolutionOnPage === "function") {
    window.showSolutionOnPage(solvedBoard, originalBoard);
  } else {
    console.error("❌ showSolutionOnPage НЕ найдена!");
  }

  // Автоматически удаляем всё после 10 секунд
  setTimeout(() => {
    if (window.showSolutionOnPage) {
      const container = document.getElementById("sudoku-solution-overlay");
      if (container) container.remove();
    }
  }, 1000);
}