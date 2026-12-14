const ROW_COUNT = 3;
const COLUMN_COUNT = 3;

const Mark = Object.freeze({ CROSS: "cross", CIRCLE: "circle" });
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
        "#display-board .mark-button",
        "#clear-button",
    );

    return displayManager;
})();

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

    return { playRound, clear };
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
        clear();
        for (let r = 0; r < ROW_COUNT; r++) {
            for (let c = 0; c < ROW_COUNT; c++) {
                const mark = markBoard[r][c];
                if (mark != "")
                    markButtonBoard[r][c].appendChild(createSVG(mark));
            }
        }
    }

    function clear() {
        markButtonBoard.forEach((row) =>
            row.forEach((parent) => {
                while (parent.firstChild) parent.removeChild(parent.firstChild);
            }),
        );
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
        setDisabled,
        focusOnClearButton,
        focusOnMarkButton,
        initListeners,
    };
}

function createDisplayManager(gameManager, markButtonsQuery, clearButtonQuery) {
    const displayBoard = createDisplayBoard(markButtonsQuery, clearButtonQuery);

    function onMarkButtonClick(r, c) {
        const { gameState, currentPlayer } = gameManager.playRound(r, c);
        console.log(gameState);
        switch (gameState) {
            case GameState.DRAW:
            case GameState.WON:
                displayBoard.setDisabled(true);
                displayBoard.focusOnClearButton();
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
}
