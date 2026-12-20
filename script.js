
let playerScore = 0;
let computerScore = 0;
let streak = 0;
let difficulty = "easy";
let gameOver = false;
let busy = false;

const icons = {
    stone: "✊",
    paper: "✋",
    scissors: "✌️"
};

const difficultyDescriptions = {
    easy: "Random computer moves",
    medium: "Learns from your recent moves",
    hard: "Studies your complete move history"
};

// Select difficulty
document.querySelectorAll(".level").forEach(button => {

    button.addEventListener("click", () => {

        if (busy || gameOver) return;

        document.querySelectorAll(".level").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        difficulty = button.dataset.level;

        document.getElementById("difficultyInfo").innerText =
            difficultyDescriptions[difficulty];

    });

});


// Play game
async function playGame(choice) {

    if (busy || gameOver) return;

    busy = true;
    setMoveButtons(true);

    try {

        const response = await fetch("/play", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                choice: choice,
                difficulty: difficulty
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to play");
        }

        updateMove("playerMove", data.player);
        updateMove("computerMove", data.computer);

        if (data.result === "win") {

            playerScore++;
            streak++;

            showResult("YOU WIN!", "Great move! You defeated the AI.", "#00e5ff");

        }

        else if (data.result === "lose") {

            computerScore++;
            streak = 0;

            showResult("YOU LOSE!", "The AI outplayed you. Try again!", "#ff3cac");

        }

        else {

            streak = 0;

            showResult("IT'S A DRAW!", "Both players chose the same move.", "#ffe45c");

        }

        updateScores();

        if (playerScore >= 5 || computerScore >= 5) {

            gameOver = true;

            if (playerScore >= 5) {
                showResult("CHAMPION!", "You won the battle! 🏆", "#00e5ff");
            } else {
                showResult("AI VICTORY!", "The computer won this match!", "#ff3cac");
            }

            document.getElementById("resultMessage").innerText =
                "Press NEW GAME to play another match.";

        }

    }

    catch (error) {

        showResult("ERROR", error.message, "#ff3cac");

    }

    finally {

        busy = false;
        setMoveButtons(gameOver);

    }

}


// Update move display
function updateMove(elementId, move) {

    const element = document.getElementById(elementId);
    const avatar = element.closest(".avatar");

    element.innerText = icons[move];

    avatar.classList.remove("animate");

    void avatar.offsetWidth;

    avatar.classList.add("animate");

}


// Update result
function showResult(title, message, color) {

    const result = document.getElementById("result");

    result.innerText = title;
    result.style.color = color;

    document.getElementById("resultMessage").innerText = message;

}


// Update score
function updateScores() {

    document.getElementById("playerScore").innerText = playerScore;

    document.getElementById("computerScore").innerText = computerScore;

    document.getElementById("streak").innerText = streak;

}


// Enable or disable moves
function setMoveButtons(disabled) {

    document.querySelectorAll(".move").forEach(button => {
        button.disabled = disabled;
    });

}


// Connect move buttons
document.querySelectorAll(".move").forEach(button => {

    button.addEventListener("click", () => {

        playGame(button.dataset.move);

    });

});


// Reset game
document.getElementById("resetBtn").addEventListener("click", async () => {

    if (busy) return;

    busy = true;
    setMoveButtons(true);

    try {

        const response = await fetch("/reset", {
            method: "POST"
        });

        if (!response.ok) {
            throw new Error("Unable to reset game");
        }

        playerScore = 0;
        computerScore = 0;
        streak = 0;
        gameOver = false;

        updateScores();

        document.getElementById("playerMove").innerText = "?";
        document.getElementById("computerMove").innerText = "?";

        showResult(
            "READY TO PLAY?",
            "Choose your move to start the battle.",
            "#00e5ff"
        );

    }

    catch (error) {

        showResult("ERROR", error.message, "#ff3cac");

    }

    finally {

        busy = false;
        setMoveButtons(false);

    }

});
