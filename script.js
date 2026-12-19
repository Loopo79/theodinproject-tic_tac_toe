const ROW_COUNT = 3;
const COLUMN_COUNT = 3;

const Mark = Object.freeze({
    CROSS: "cross",
    CROSSED_CIRCLE: "crossed_circle",
    CIRCLE: "circle",
    FULL_CIRCLE: "full_circle",
    SQUARE: "square",
    TRIANGLE: "triangle",
    REVERSE_TRIANGLE: "reverse_triangle",
});
const GameState = Object.freeze({
    WON: "won",
    DRAW: "draw",
    CONTINUE: "continue",
    FAILED: "failed",
});

(function init() {
    const p1 = createPlayer("Player 1", Mark.CROSS);
    const p2 = createPlayer("Player 2", Mark.CIRCLE);

    const gameManager = createGameManager(p1, p2);

    const nameDisplayManager = createNameDisplayManager(
        "#player-one-display",
        "#player-two-display",
    );

    const displayBoard = createDisplayBoard(
        "#display-board .mark-button",
        "#clear-button",
    );

    const modalManager = createModalManager(
        "#winner-display-modal",
        "#winner-message-display",
        "#winner-name-display",
    );

    const formManager = createFormManager(
        "#player-form",
        "#player-one-name",
        "#player-one-mark",
        "#player-one-color",
        "#player-two-name",
        "#player-two-mark",
        "#player-two-color",
    );

    const displayManager = createDisplayManager(
        gameManager,
        nameDisplayManager,
        displayBoard,
        modalManager,
        formManager,
    );

    return displayManager;
})();

function createPlayer(name, mark, color = "black") {
    const id = name;
    return {
        name,
        coloredMark: { mark, color },
        get id() {
            return id;
        },
    };
}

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

    //TODO: give proper var names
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

// The GameManager doesn't care about player details other than id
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

    return { playRound, clear, p1, p2 };
}

function createNameDisplayManager(
    playerOneNameDisplayQuery,
    playerTwoNameDisplayQuery,
) {
    const playerOneNameDisplayElement = document.querySelector(
        playerOneNameDisplayQuery,
    );
    const playerTwoNameDisplayElement = document.querySelector(
        playerTwoNameDisplayQuery,
    );

    function setNames(playerOneName, playerTwoName) {
        playerOneNameDisplayElement.innerText = playerOneName;
        playerTwoNameDisplayElement.innerText = playerTwoName;
    }

    return { setNames };
}

function createSVG(coloredMark) {
    if (!coloredMark.color) coloredMark.color = "black";

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", 100);
    svg.setAttribute("height", 100);
    switch (coloredMark.mark) {
        case Mark.CROSS:
            const cross = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "path",
            );
            cross.setAttribute("fill", "none");
            cross.setAttribute("stroke-width", "8");
            cross.setAttribute("stroke", coloredMark.color);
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
            crossed_circle_cross.setAttribute("stroke", coloredMark.color);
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
            crossed_circle_circle.setAttribute("stroke", coloredMark.color);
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
            circle.setAttribute("stroke", coloredMark.color);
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
            full_circle.setAttribute("fill", coloredMark.color);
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
            square.setAttribute("stroke", coloredMark.color);
            square.setAttribute("d", "M 15 15 L 85 15 L 85 85 L 15 85 L 15 15");
            svg.appendChild(square);
            break;

        case Mark.TRIANGLE:
            const triangle = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "path",
            );
            triangle.setAttribute("fill", "none");
            triangle.setAttribute("stroke-width", "8");
            triangle.setAttribute("stroke", coloredMark.color);
            triangle.setAttribute("d", "M 50 15 L 85 85 L 15 85 Z");
            svg.appendChild(triangle);
            break;

        case Mark.REVERSE_TRIANGLE:
            const reverse_triangle = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "path",
            );
            reverse_triangle.setAttribute("fill", "none");
            reverse_triangle.setAttribute("stroke-width", "8");
            reverse_triangle.setAttribute("stroke", coloredMark.color);
            reverse_triangle.setAttribute("d", "M 15 15 L 85 15 L 50 85 Z");
            svg.appendChild(reverse_triangle);
            break;
    }
    return svg;
}

function createDisplayBoard(markButtonsQuery, clearButtonQuery) {
    const coloredMarkBoard = arrayToBoardArray(
        Array(ROW_COUNT * COLUMN_COUNT).fill(""),
    );

    const markButtonBoard = arrayToBoardArray([
        ...document.querySelectorAll(markButtonsQuery),
    ]);
    const clearButton = document.querySelector(clearButtonQuery);

    function place(r, c, coloredMark) {
        coloredMarkBoard[r][c] = coloredMark;
    }

    function refreshDisplay() {
        clearDisplay();
        for (let r = 0; r < ROW_COUNT; r++) {
            for (let c = 0; c < ROW_COUNT; c++) {
                const coloredMark = coloredMarkBoard[r][c];
                if (coloredMark)
                    markButtonBoard[r][c].appendChild(createSVG(coloredMark));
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
                coloredMarkBoard[r][c] = "";
            }
        }
    }

    function clear() {
        clearBoard();
        clearDisplay();
    }

    function changeColoredMarks(
        oldColoredMark1,
        newColoredMark1,
        oldColoredMark2,
        newColoredMark2,
    ) {
        for (let r = 0; r < ROW_COUNT; r++) {
            for (let c = 0; c < ROW_COUNT; c++) {
                const mark = coloredMarkBoard[r][c];
                if (mark === oldColoredMark1)
                    coloredMarkBoard[r][c] = newColoredMark1;
                if (mark === oldColoredMark2)
                    coloredMarkBoard[r][c] = newColoredMark2;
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
        changeColoredMarks,
        setDisabled,
        focusOnClearButton,
        focusOnMarkButton,
        initListeners,
    };
}

function createFormManager(
    formQuery,
    playerOneNameQuery,
    playerOneMarkQuery,
    playerOneColorQuery,
    playerTwoNameQuery,
    playerTwoMarkQuery,
    playerTwoColorQuery,
) {
    function onValidSubmit(newPlayerOne, newPlayerTwo) {
        console.error(
            "Error: onValidSubmit function not set. Called with: ",
            newPlayerOne,
            newPlayerTwo,
        );
    }

    function setOnValidSubmit(func) {
        onValidSubmit = func;
    }

    const formElement = document.querySelector(formQuery);
    const playerOneNameElement = document.querySelector(playerOneNameQuery);
    const playerOneMarkElement = document.querySelector(playerOneMarkQuery);
    const playerOneColorElement = document.querySelector(playerOneColorQuery);
    const playerTwoNameElement = document.querySelector(playerTwoNameQuery);
    const playerTwoMarkElement = document.querySelector(playerTwoMarkQuery);
    const playerTwoColorElement = document.querySelector(playerTwoColorQuery);

    function initListeners() {
        formElement.addEventListener("submit", (e) => {
            e.preventDefault();
            const playerOneName = playerOneNameElement.value;
            const playerOneMark = playerOneMarkElement.value;
            const playerOneColor = playerOneColorElement.value;
            const playerTwoName = playerTwoNameElement.value;
            const playerTwoMark = playerTwoMarkElement.value;
            const playerTwoColor = playerTwoColorElement.value;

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

            const newPlayerOne = createPlayer(
                playerOneName,
                playerOneMark,
                playerOneColor,
            );
            const newPlayerTwo = createPlayer(
                playerTwoName,
                playerTwoMark,
                playerTwoColor,
            );

            onValidSubmit(newPlayerOne, newPlayerTwo);
        });
    }

    return { initListeners, setOnValidSubmit };
}

function createModalManager(
    winnerModalQuery,
    winnerMessageDisplayQuery,
    winnerNameDisplayQuery,
) {
    const winnerModal = document.querySelector(winnerModalQuery);
    const winnerMessageDisplay = document.querySelector(
        winnerMessageDisplayQuery,
    );
    const winnerNameDisplay = document.querySelector(winnerNameDisplayQuery);

    function display(currentPlayer, gameState) {
        const messages = {
            [GameState.WON]: {
                message: "Congrats! The winner is",
                name: currentPlayer.name,
            },
            [GameState.DRAW]: {
                message: "It was a Draw...",
                name: "No one won",
            },
        };

        winnerMessageDisplay.innerText = messages[gameState].message;
        winnerNameDisplay.innerText = messages[gameState].name;
        winnerModal.showModal();
    }

    return { display };
}

function createDisplayManager(
    gameManager,
    nameDisplayManager,
    displayBoard,
    modalManager,
    formManager,
) {
    function onMarkButtonClick(r, c) {
        const { gameState, currentPlayer } = gameManager.playRound(r, c);
        console.log(gameState);

        if (gameState === GameState.FAILED) return;

        if (gameState === GameState.WON || gameState === GameState.DRAW) {
            displayBoard.setDisabled(true);
            displayBoard.focusOnClearButton();
            modalManager.display(currentPlayer, gameState);
        }

        displayBoard.place(r, c, currentPlayer.coloredMark);
        displayBoard.refreshDisplay();
    }

    function onClearButtonClick() {
        gameManager.clear();
        displayBoard.clear();
        displayBoard.setDisabled(false);
        displayBoard.focusOnMarkButton(0, 0);
    }

    displayBoard.initListeners(onMarkButtonClick, onClearButtonClick);
    formManager.initListeners();

    formManager.setOnValidSubmit((p1, p2) => {
        gameManager.p1.name = p1.name;
        gameManager.p2.name = p2.name;
        nameDisplayManager.setNames(p1.name, p2.name);
        if (
            gameManager.p1.coloredMark.mark !== p1.coloredMark.mark ||
            gameManager.p2.coloredMark.mark !== p2.coloredMark.mark ||
            gameManager.p1.coloredMark.color !== p1.coloredMark.color ||
            gameManager.p2.coloredMark.color !== p2.coloredMark.color
        ) {
            displayBoard.changeColoredMarks(
                gameManager.p1.coloredMark,
                p1.coloredMark,
                gameManager.p2.coloredMark,
                p2.coloredMark,
            );
            displayBoard.refreshDisplay();
            gameManager.p1.coloredMark = p1.coloredMark;
            gameManager.p2.coloredMark = p2.coloredMark;
        }
    });
}
