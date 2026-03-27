(function () {
  let puzzleData = null;

  fetch("https://threeinarow-api.onrender.com/threeinarow/sample")
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      puzzleData = data;

      // decide fixed cells
      for (let row = 0; row < puzzleData.rows.length; row++) {
        for (let col = 0; col < puzzleData.rows[row].length; col++) {
          let cell = puzzleData.rows[row][col];

          if (cell.currentState !== 0) {
            cell.fixed = true;
          } else {
            cell.fixed = false;
          }
        }
      }

      drawPuzzle();
    })
    .catch(function (error) {
      console.log("Error:", error);
    });

  document.getElementById("checkBtn").addEventListener("click", checkPuzzle);
  document.getElementById("showErrors").addEventListener("change", drawPuzzle);
  document.getElementById("saveBtn").addEventListener("click", saveGame);
  document.getElementById("loadBtn").addEventListener("click", loadGame);

  function drawPuzzle() {
    let gameDiv = document.getElementById("game");
    gameDiv.innerHTML = "";

    let showErrorsChecked = document.getElementById("showErrors").checked;
    let table = document.createElement("table");

    for (let row = 0; row < puzzleData.rows.length; row++) {
      let tr = document.createElement("tr");

      for (let col = 0; col < puzzleData.rows[row].length; col++) {
        let td = document.createElement("td");
        let cell = puzzleData.rows[row][col];

        td.className = "state" + cell.currentState;

        if (cell.fixed === true) {
          td.classList.add("fixed");
        } else {
          td.addEventListener("click", function () {
            cell.currentState = cell.currentState + 1;

            if (cell.currentState > 2) {
              cell.currentState = 0;
            }

            drawPuzzle();
          });
        }

        if (showErrorsChecked === true && isCellWrong(row, col) === true) {
          td.classList.add("error");
        }

        tr.appendChild(td);
      }

      table.appendChild(tr);
    }

    gameDiv.appendChild(table);
  }

  function isCellWrong(row, col) {
    let cell = puzzleData.rows[row][col];

    if (cell.currentState === 0) {
      return false;
    }

    let rowLength = puzzleData.rows[row].length;
    let colLength = puzzleData.rows.length;

    let count1Row = 0;
    let count2Row = 0;
    let count1Col = 0;
    let count2Col = 0;

    for (let c = 0; c < rowLength; c++) {
      if (puzzleData.rows[row][c].currentState === 1) {
        count1Row = count1Row + 1;
      }

      if (puzzleData.rows[row][c].currentState === 2) {
        count2Row = count2Row + 1;
      }
    }

    for (let r = 0; r < colLength; r++) {
      if (puzzleData.rows[r][col].currentState === 1) {
        count1Col = count1Col + 1;
      }

      if (puzzleData.rows[r][col].currentState === 2) {
        count2Col = count2Col + 1;
      }
    }

    if (count1Row > rowLength / 2 || count2Row > rowLength / 2) {
      return true;
    }

    if (count1Col > colLength / 2 || count2Col > colLength / 2) {
      return true;
    }

    for (let c = 0; c < rowLength - 2; c++) {
      let first = puzzleData.rows[row][c].currentState;
      let second = puzzleData.rows[row][c + 1].currentState;
      let third = puzzleData.rows[row][c + 2].currentState;

      if (first !== 0 && first === second && second === third) {
        if (col === c || col === c + 1 || col === c + 2) {
          return true;
        }
      }
    }

    for (let r = 0; r < colLength - 2; r++) {
      let first = puzzleData.rows[r][col].currentState;
      let second = puzzleData.rows[r + 1][col].currentState;
      let third = puzzleData.rows[r + 2][col].currentState;

      if (first !== 0 && first === second && second === third) {
        if (row === r || row === r + 1 || row === r + 2) {
          return true;
        }
      }
    }

    return false;
  }

  function checkPuzzle() {
    let hasWrong = false;
    let isComplete = true;

    for (let row = 0; row < puzzleData.rows.length; row++) {
      for (let col = 0; col < puzzleData.rows[row].length; col++) {
        let cell = puzzleData.rows[row][col];

        if (cell.currentState === 0) {
          isComplete = false;
        }

        if (isCellWrong(row, col) === true) {
          hasWrong = true;
        }
      }
    }

    let message = document.getElementById("message");

    if (hasWrong === true) {
      message.textContent = "Something is wrong";
    } else if (isComplete === true) {
      message.textContent = "You did it!!";
    } else {
      message.textContent = "So far so good";
    }

    drawPuzzle();
  }

  function saveGame() {
    localStorage.setItem("threeInARowSave", JSON.stringify(puzzleData));
    document.getElementById("message").textContent = "Game saved";
  }

  function loadGame() {
    let savedGame = localStorage.getItem("threeInARowSave");

    if (savedGame) {
      puzzleData = JSON.parse(savedGame);
      drawPuzzle();
      document.getElementById("message").textContent = "Game loaded";
    } else {
      document.getElementById("message").textContent = "No saved game found";
    }
  }
})();
