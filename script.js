const R = 3;
const C = 3;
const Mark = Object.freeze({ CROSS: "cross", CIRCLE: "circle" });

function arrayToBoardArray(array) {
    let board = [];

    for (let i = 0; i < R; i++) {
        board.push(array.slice(i * C, (i + 1) * C));
    }

    return board;
}

function getMarkButtons() {
    return arrayToBoardArray([
        ...document.querySelectorAll("#display-board .mark-button"),
    ]);
}

function initListeners(clear) {
    const clearButton = document.querySelector("#clear-button");

    clearButton.addEventListener("click", clear);
}

function init() {
    const p1 = createPlayer("Player 1", Mark.CROSS);
    const p2 = createPlayer("Player 2", Mark.CIRCLE);
    const displayBoard = createDisplayBoard(getMarkButtons());

    const game = createGame(p1, p2, displayBoard);

    displayBoard.initListeners(game.playRound);

    initListeners(game.clear);

    return game;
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

function createPlayer(name, mark) {
    return { name, mark };
}

function createGameBoard() {
    const board = Array.from({ length: R }, () => Array(C).fill(""));

    function place(r, c, mark) {
        if (board[r][c] === "") {
            board[r][c] = mark;
            return true;
        }
        return false;
    }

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

function createDisplayBoard(board) {
    function place(r, c, mark) {
        let parent = board[r][c];
        parent.appendChild(createSVG(mark));
    }

    function clear() {
        board.forEach((row) =>
            row.forEach((parent) => {
                while (parent.firstChild) parent.removeChild(parent.firstChild);
            }),
        );
    }

    function initListeners(playRound) {
        let r = 0;
        let c = 0;
        for (const row of getMarkButtons()) {
            for (const btn of row) {
                let currentR = r;
                let currentC = c;
                btn.addEventListener("click", (e) =>
                    playRound(currentR, currentC),
                );
                c = c + 1;
                if (c === C) {
                    c = 0;
                    r = (r + 1) % R;
                }
            }
        }
    }

    return { place, clear, initListeners };
}

function createGame(p1, p2, displayBoard) {
    const gameBoard = createGameBoard();

    let currentPlayer = p1;

    function playRound(r, c) {
        if (gameBoard.place(r, c, currentPlayer.mark)) {
            displayBoard.place(r, c, currentPlayer.mark);

            if (gameBoard.evaluate(r, c)) {
                console.log(currentPlayer.name);
                return currentPlayer.name;
            }
        }
        currentPlayer = currentPlayer === p1 ? p2 : p1;
        return "";
    }

    function clear() {
        gameBoard.clear();
        displayBoard.clear();
    }
    return { playRound, clear };
}

init();
