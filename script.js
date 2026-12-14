const ROW_COUNT = 3;
const COLUMN_COUNT = 3;

const Mark = Object.freeze({
    CROSS: "cross",
    CROSSED_CIRCLE: "crossed_circle",
    CIRCLE: "circle",
    FULL_CIRCLE: "full_circle",
    SQUARE: "square",
});
const GameState = Object.freeze({
    WON: "won",
    DRAW: "draw",
    CONTINUE: "continue",
    FAILED: "failed",
});
// Used for internal representation and also as a default name
const PlayerID = Object.freeze({
    ONE: "Player 1",
    TWO: "Player 2",
});

(function init() {
    const p1 = createPlayer(PlayerID.ONE, Mark.CROSS);
    const p2 = createPlayer(PlayerID.TWO, Mark.CIRCLE);

    const gameManager = createGameManager(p1, p2);

    const displayManager = createDisplayManager(
        gameManager,
        "#player-one-display",
        "#player-two-display",
        "#display-board .mark-button",
        "#clear-button",
        "#winner-display-modal",
        "#winner-message-display",
        "#winner-name-display",
        "#player-form",
        "#player-one-name",
        "#player-one-mark",
        "#player-two-name",
        "#player-two-mark",
    );

    return displayManager;
})();

function isValidMark(mark) {
    return Object.values(Mark).includes(mark);
}

function arrayToBoardArray(array) {
    let board = [];

    for (let i = 0; i < ROW_COUNT; i++) {
        board.push(array.slice(i * COLUMN_COUNT, (i + 1) * COLUMN_COUNT));
    }

    return board;
}

function createPlayer(name, mark) {
    const id = name;
    return {
        name,
        mark,
        get id() {
            return id;
        },
    };
}

function createGameBoard() {
    const board = arrayToBoardArray(Array(ROW_COUNT * COLUMN_COUNT).fill(""));

    function place(r, c, id) {
        if (board[r][c] === "") {
            board[r][c] = id;
            return true;
        }
        return false;
    }

    // TODO add TODO
    function evaluate(r, c) {
        if (board[r][0] === board[r][1] && board[r][1] === board[r][2])
            return true;
        if (board[0][c] === board[1][c] && board[1][c] === board[2][c])
            return true;

        if (
            r === c &&
            board[0][0] === board[1][1] &&
            board[1][1] === board[2][2]
        )
            return true;
        if (
            r + c === 2 &&
            board[0][2] === board[1][1] &&
            board[1][1] === board[2][0]
        )
            return true;
        return false;
    }

    function clear() {
        board.forEach((row) => row.fill(""));
    }

    function isFull() {
        for (const row of board) {
            for (const mark of row) {
                if (mark === "") {
                    return false;
                }
            }
        }
        return true;
    }

    return { place, evaluate, clear, isFull };
}

function createGameManager(p1, p2) {
    const gameBoard = createGameBoard();

    let currentPlayer = p1;

    function playRound(r, c) {
        const output = { gameState: GameState.FAILED, currentPlayer };

        const isPlaced = gameBoard.place(r, c, currentPlayer.id);

        if (isPlaced) {
            output.gameState = GameState.CONTINUE;
            currentPlayer = currentPlayer === p1 ? p2 : p1;

            if (gameBoard.isFull()) output.gameState = GameState.DRAW;

            if (gameBoard.evaluate(r, c)) output.gameState = GameState.WON;
        }

        console.log(output);
        return output;
    }

    function clear() {
        gameBoard.clear();
        currentPlayer = p1;
    }

    function getPlayer(pid) {
        switch (pid) {
            case p1.id:
                return Object.freeze({ ...p1 });
            case p2.id:
                return Object.freeze({ ...p2 });
        }
    }

    function setPlayerName(pid, name) {
        switch (pid) {
            case p1.id:
                p1.name = name;
                break;
            case p2.id:
                p2.name = name;
                break;
        }
    }

    function setPlayerMark(pid, mark) {
        if (!isValidMark(mark)) return;

        switch (pid) {
            case p1.id:
                p1.mark = mark;
                break;
            case p2.id:
                p2.mark = mark;
                break;
        }
    }

    return { playRound, clear, getPlayer, setPlayerName, setPlayerMark };
}

function createSVG(mark) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", 100);
    svg.setAttribute("height", 100);
    switch (mark) {
        case Mark.CROSS:
            const cross = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "path",
            );
            cross.setAttribute("fill", "none");
            cross.setAttribute("stroke-width", "8");
            cross.setAttribute("stroke", "black");
            cross.setAttribute("d", "M 15 15 L 85 85 M 85 15 L 15 85");
            svg.appendChild(cross);
            break;

        case Mark.CROSSED_CIRCLE:
            const crossed_circle_cross = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "path",
            );
            crossed_circle_cross.setAttribute("fill", "none");
            crossed_circle_cross.setAttribute("stroke-width", "8");
            crossed_circle_cross.setAttribute("stroke", "black");
            crossed_circle_cross.setAttribute(
                "d",
                "M 20 20 L 80 80 M 80 20 L 20 80",
            );
            svg.appendChild(crossed_circle_cross);

            const crossed_circle_circle = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "circle",
            );
            crossed_circle_circle.setAttribute("fill", "none");
            crossed_circle_circle.setAttribute("stroke-width", "8");
            crossed_circle_circle.setAttribute("stroke", "black");
            crossed_circle_circle.setAttribute("r", "40");
            crossed_circle_circle.setAttribute("cx", "50");
            crossed_circle_circle.setAttribute("cy", "50");
            svg.appendChild(crossed_circle_circle);
            break;

        case Mark.CIRCLE:
            const circle = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "circle",
            );
            circle.setAttribute("fill", "none");
            circle.setAttribute("stroke-width", "8");
            circle.setAttribute("stroke", "black");
            circle.setAttribute("r", "40");
            circle.setAttribute("cx", "50");
            circle.setAttribute("cy", "50");
            svg.appendChild(circle);
            break;

        case Mark.FULL_CIRCLE:
            const full_circle = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "circle",
            );
            full_circle.setAttribute("fill", "black");
            full_circle.setAttribute("r", "40");
            full_circle.setAttribute("cx", "50");
            full_circle.setAttribute("cy", "50");
            svg.appendChild(full_circle);
            break;

        case Mark.SQUARE:
            const square = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "path",
            );
            square.setAttribute("fill", "none");
            square.setAttribute("stroke-width", "8");
            square.setAttribute("stroke", "black");
            square.setAttribute("d", "M 15 15 L 85 15 L 85 85 L 15 85 L 15 15");
            svg.appendChild(square);
            break;
    }
    return svg;
}

function createDisplayBoard(markButtonsQuery, clearButtonQuery) {
    const markBoard = arrayToBoardArray(
        Array(ROW_COUNT * COLUMN_COUNT).fill(""),
    );

    const markButtonBoard = arrayToBoardArray([
        ...document.querySelectorAll(markButtonsQuery),
    ]);
    const clearButton = document.querySelector(clearButtonQuery);

    function place(r, c, mark) {
        markBoard[r][c] = mark;
    }

    function refreshDisplay() {
        clearDisplay();
        for (let r = 0; r < ROW_COUNT; r++) {
            for (let c = 0; c < ROW_COUNT; c++) {
                const mark = markBoard[r][c];
                if (mark != "")
                    markButtonBoard[r][c].appendChild(createSVG(mark));
            }
        }
    }

    function clearDisplay() {
        markButtonBoard.forEach((row) =>
            row.forEach((parent) => {
                while (parent.firstChild) parent.removeChild(parent.firstChild);
            }),
        );
    }

    function clearBoard() {
        for (let r = 0; r < ROW_COUNT; r++) {
            for (let c = 0; c < ROW_COUNT; c++) {
                markBoard[r][c] = "";
            }
        }
    }

    function clear() {
        clearBoard();
        clearDisplay();
    }

    function changeMarks(old_mark1, new_mark1, old_mark2, new_mark2) {
        for (let r = 0; r < ROW_COUNT; r++) {
            for (let c = 0; c < ROW_COUNT; c++) {
                const mark = markBoard[r][c];
                if (mark === old_mark1) markBoard[r][c] = new_mark1;
                if (mark === old_mark2) markBoard[r][c] = new_mark2;
            }
        }
    }

    function focusOnClearButton() {
        clearButton.focus();
    }

    function focusOnMarkButton(r, c) {
        markButtonBoard[r][c].focus();
    }

    function setDisabled(bool) {
        markButtonBoard.forEach((row) =>
            row.forEach((btn) => {
                btn.disabled = bool;
            }),
        );
    }

    function initListeners(onMarkButtonClick, onClearButtonClick) {
        markButtonBoard.forEach((row, r) => {
            row.forEach((btn, c) => {
                btn.addEventListener("click", (e) => onMarkButtonClick(r, c));
            });
        });

        clearButton.addEventListener("click", onClearButtonClick);
    }

    return {
        place,
        refreshDisplay,
        clear,
        changeMarks,
        setDisabled,
        focusOnClearButton,
        focusOnMarkButton,
        initListeners,
    };
}

function createDisplayManager(
    gameManager,
    playerOneNameDisplayQuery,
    playerTwoNameDisplayQuery,
    markButtonsQuery,
    clearButtonQuery,
    winnerModalQuery,
    winnerMessageDisplayQuery,
    winnerNameDisplayQuery,
    formQuery,
    playerOneNameQuery,
    playerOneMarkQuery,
    playerTwoNameQuery,
    playerTwoMarkQuery,
) {
    const displayBoard = createDisplayBoard(markButtonsQuery, clearButtonQuery);

    const winnerModal = document.querySelector(winnerModalQuery);
    const winnerMessageDisplay = document.querySelector(
        winnerMessageDisplayQuery,
    );
    const winnerNameDisplay = document.querySelector(winnerNameDisplayQuery);

    function onMarkButtonClick(r, c) {
        const { gameState, currentPlayer } = gameManager.playRound(r, c);
        console.log(gameState);
        switch (gameState) {
            case GameState.DRAW:
                winnerMessageDisplay.innerText = "It was a Draw...";
                winnerNameDisplay.innerText = "No one won";

            case GameState.WON:
                winnerMessageDisplay.innerText = "Congrats! The winner is";
                winnerNameDisplay.innerText = currentPlayer.name;
                displayBoard.setDisabled(true);
                displayBoard.focusOnClearButton();
                winnerModal.showModal();

            case GameState.CONTINUE:
                displayBoard.place(r, c, currentPlayer.mark);
                displayBoard.refreshDisplay();
        }
    }

    function onClearButtonClick() {
        gameManager.clear();
        displayBoard.clear();
        displayBoard.setDisabled(false);
        displayBoard.focusOnMarkButton(0, 0);
    }

    displayBoard.initListeners(onMarkButtonClick, onClearButtonClick);

    const formElement = document.querySelector(formQuery);
    const playerOneNameElement = document.querySelector(playerOneNameQuery);
    const playerOneMarkElement = document.querySelector(playerOneMarkQuery);
    const playerTwoNameElement = document.querySelector(playerTwoNameQuery);
    const playerTwoMarkElement = document.querySelector(playerTwoMarkQuery);

    function setDisplayName(playerOneName, playerTwoName) {
        document.querySelector(playerOneNameDisplayQuery).innerText =
            playerOneName;
        document.querySelector(playerTwoNameDisplayQuery).innerText =
            playerTwoName;
    }

    formElement.addEventListener("submit", (e) => {
        e.preventDefault();
        const playerOneName = playerOneNameElement.value;
        const playerOneMark = playerOneMarkElement.value;
        const playerTwoName = playerTwoNameElement.value;
        const playerTwoMark = playerTwoMarkElement.value;

        if (playerOneName === playerTwoName) {
            alert("Player names can't be equal");
            return;
        }
        if (playerOneMark === playerTwoMark) {
            alert("Player marks can't be equal");
            return;
        }
        if (!isValidMark(playerOneMark) || !isValidMark(playerTwoMark)) {
            alert("Error: Invalid mark received!");
            return;
        }

        const oldPlayer1 = gameManager.getPlayer(PlayerID.ONE);
        const oldPlayer2 = gameManager.getPlayer(PlayerID.TWO);

        gameManager.setPlayerName(PlayerID.ONE, playerOneName);
        gameManager.setPlayerName(PlayerID.TWO, playerTwoName);
        setDisplayName(playerOneName, playerTwoName);

        if (
            oldPlayer1.mark !== playerOneMark ||
            oldPlayer2.mark !== playerTwoMark
        ) {
            gameManager.setPlayerMark(PlayerID.ONE, playerOneMark);
            gameManager.setPlayerMark(PlayerID.TWO, playerTwoMark);
            displayBoard.changeMarks(
                oldPlayer1.mark,
                playerOneMark,
                oldPlayer2.mark,
                playerTwoMark,
            );
            displayBoard.refreshDisplay();
        }
    });
}
