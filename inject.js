(function () {
  'use strict';

  window.showSolutionOnPage = function (solvedBoard, originalBoard) {
    console.log("✅ showSolutionOnPage вызвана", { solvedBoard, originalBoard });

    // // === Отображение таблицы решения ===
    // const solutionContainer = document.getElementById("sudoku-solution-overlay");
    // if (solutionContainer) solutionContainer.remove();

    // const container = document.createElement("div");
    // container.id = "sudoku-solution-overlay";
    // container.style.position = "fixed";
    // container.style.top = "10px";
    // container.style.right = "10px";
    // container.style.backgroundColor = "#fff";
    // container.style.border = "1px solid #ccc";
    // container.style.zIndex = "999999";
    // container.style.padding = "10px";
    // container.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
    // container.style.maxHeight = "80vh";
    // container.style.overflowY = "auto";

    // const title = document.createElement("h3");
    // title.textContent = "Решённое судоку:";
    // container.appendChild(title);

    // const table = document.createElement("table");
    // for (let row = 0; row < 9; row++) {
    //   const tr = document.createElement("tr");
    //   for (let col = 0; col < 9; col++) {
    //     const td = document.createElement("td");
    //     td.style.width = "25px";
    //     td.style.height = "25px";
    //     td.style.textAlign = "center";
    //     td.style.border = "1px solid #aaa";
    //     td.style.fontSize = "14px";
    //     td.textContent = solvedBoard[row][col];

    //     if (originalBoard[row][col] !== 0) {
    //       td.style.backgroundColor = "#ddd";
    //     }

    //     tr.appendChild(td);
    //   }
    //   table.appendChild(tr);
    // }

    // container.appendChild(table);
    // const closeBtn = document.createElement("button");
    // closeBtn.textContent = "×";
    // closeBtn.style.position = "absolute";
    // closeBtn.style.top = "5px";
    // closeBtn.style.right = "5px";
    // closeBtn.style.background = "none";
    // closeBtn.style.border = "none";
    // closeBtn.style.fontSize = "18px";
    // closeBtn.style.cursor = "pointer";
    // closeBtn.onclick = () => container.remove();
    // container.appendChild(closeBtn);
    // document.body.appendChild(container);

    // === Подстановка значений только в пустые ячейки ===
    const cells = document.querySelectorAll(".sudoku-board-cell");

    let index = 0;

    function processNextEmptyCell() {
      if (index >= cells.length) {
        console.log("🎉 Все ячейки обработаны!");
        window.injected = false; // Сбрасываем флаг
        return;
      }

      const cell = cells[index];
      const id = parseInt(cell.getAttribute("data-cell-id"));
      const row = Math.floor(id / 9);
      const col = id % 9;
      index++;

      // Пропускаем исходные ячейки
      if (originalBoard[row][col] !== 0) {
        return setTimeout(processNextEmptyCell, 10); // Мгновенно
      }

      // Только пустые ячейки требуют задержки и ввода
      let input = cell.querySelector("input");

      if (!input) {
        cell.innerHTML = "";
        input = document.createElement("input");
        input.type = "text";
        input.maxLength = 1;
        input.style.width = "20px";
        input.style.height = "20px";
        input.style.textAlign = "center";
        input.style.border = "none";
        input.style.backgroundColor = "transparent";
        input.style.fontSize = "16px";
        cell.appendChild(input);
      }

      simulateInput(cell, input, solvedBoard[row][col]);

      // Задержка только для пустых ячеек
      setTimeout(processNextEmptyCell, 350);
    }

    setTimeout(processNextEmptyCell, 100); // Начинаем

    // === Через 10 секунд удаляем всё ===
    setTimeout(() => {
      console.log("🧹 Сбрасываем состояние расширения");
      document.getElementById("sudoku-solution-overlay")?.remove();
      cells.forEach(cell => {
        const input = cell.querySelector("input");
        if (input) input.remove();
      });
    }, 1000); // 10 секунд после ввода
  };

  function simulateInput(cell, inputElement, value) {
    const val = value.toString();

    cell.click(); // Активируем ячейку
    inputElement.focus();
    inputElement.value = val;

    const keydown = new KeyboardEvent("keydown", {
      key: val,
      code: `Digit${val}`,
      keyCode: 48 + parseInt(val),
      which: 48 + parseInt(val),
      bubbles: true,
      cancelable: true
    });

    const inputEvent = new InputEvent("input", {
      inputType: "insertText",
       val,
      bubbles: true,
      cancelable: true
    });

    const changeEvent = new Event("change", { bubbles: true });
    const keyup = new KeyboardEvent("keyup", {
      key: val,
      code: `Digit${val}`,
      keyCode: 48 + parseInt(val),
      which: 48 + parseInt(val),
      bubbles: true,
      cancelable: true
    });

    inputElement.dispatchEvent(keydown);
    inputElement.dispatchEvent(inputEvent);
    inputElement.dispatchEvent(changeEvent);
    inputElement.dispatchEvent(keyup);
    inputElement.blur();
  }
})();