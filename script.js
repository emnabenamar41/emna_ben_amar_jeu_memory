// Emojis used in the game

// Emojis used in the game
const emojis = [
    "🍔", "🍕", "🌮", "🍟",
    "🍩", "🍦", "🍿", "🧁"
];

// Levels
const levels = {
    easy: 4,
    medium: 6,
    hard: 8
};

// DOM Elements
const gameBoard = document.getElementById("gameBoard");
const movesElement = document.getElementById("moves");
const timerElement = document.getElementById("timer");
const pairsElement = document.getElementById("pairs");
const levelSelect = document.getElementById("level");
const restartBtn = document.getElementById("restartBtn");
const messageElement = document.getElementById("message");
const bestScoresElement = document.getElementById("bestScores");

// Game Variables
let cards = [];
let flippedCards = [];
let moves = 0;
let matchedPairs = 0;
let seconds = 0;
let timerInterval = null;
let lockBoard = false;
let gameStarted = false;
let currentLevel = "easy";

// Shuffle Array
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Start Timer
function startTimer() {
    if (timerInterval) return;

    timerInterval = setInterval(() => {
        seconds++;
        updateTimer();
    }, 1000);
}

// Update Timer
function updateTimer() {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    timerElement.textContent =
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0");
}

// Stop Timer
function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

// Create Cards
function createCards() {
    const numberOfPairs = levels[currentLevel];

    let selectedEmojis = emojis.slice(0, numberOfPairs);
    let cardValues = [...selectedEmojis, ...selectedEmojis];

    shuffle(cardValues);

    gameBoard.innerHTML = "";
    cards = [];

    cardValues.forEach((emoji) => {
        const card = document.createElement("div");

        card.classList.add("card");
        card.dataset.emoji = emoji;

        card.innerHTML = `
            <div class="card-inner">
                <div class="card-back">?</div>
                <div class="card-front">${emoji}</div>
            </div>
        `;

        card.addEventListener("click", () => flipCard(card));

        gameBoard.appendChild(card);
        cards.push(card);
    });

    gameBoard.style.gridTemplateColumns = "repeat(4, 1fr)";
}

// Flip Card
function flipCard(card) {
    if (lockBoard) return;
    if (card.classList.contains("flipped")) return;
    if (card.classList.contains("matched")) return;

    if (!gameStarted) {
        gameStarted = true;
        startTimer();
    }

    card.classList.add("flipped");
    flippedCards.push(card);

    if (flippedCards.length === 2) {
        moves++;
        movesElement.textContent = moves;
        checkMatch();
    }
}

// Check Match
function checkMatch() {
    const [card1, card2] = flippedCards;

    const isMatch =
        card1.dataset.emoji === card2.dataset.emoji;

    if (isMatch) {
        card1.classList.add("matched");
        card2.classList.add("matched");

        matchedPairs++;

        pairsElement.textContent =
            `${matchedPairs} / ${levels[currentLevel]}`;

        flippedCards = [];

        if (matchedPairs === levels[currentLevel]) {
            winGame();
        }
    } else {
        lockBoard = true;

        setTimeout(() => {
            card1.classList.remove("flipped");
            card2.classList.remove("flipped");

            flippedCards = [];
            lockBoard = false;
        }, 1000);
    }
}

// Win Game
function winGame() {
    stopTimer();

    messageElement.innerHTML =
        `🎉 Congratulations! You won in ${moves} moves and ${formatTime(seconds)}!`;

    saveBestScore();
    displayBestScores();
}

// Format Time
function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;

    return `${minutes}m ${secs}s`;
}

// Save Score
function saveBestScore() {
    const score = {
        moves: moves,
        time: seconds
    };

    let bestScores =
        JSON.parse(localStorage.getItem("memoryScores")) || {};

    if (!bestScores[currentLevel]) {
        bestScores[currentLevel] = score;
    } else {
        const oldScore = bestScores[currentLevel];

        if (
            score.moves < oldScore.moves ||
            (
                score.moves === oldScore.moves &&
                score.time < oldScore.time
            )
        ) {
            bestScores[currentLevel] = score;
        }
    }

    localStorage.setItem(
        "memoryScores",
        JSON.stringify(bestScores)
    );
}

// Display Best Scores
function displayBestScores() {
    let bestScores =
        JSON.parse(localStorage.getItem("memoryScores")) || {};

    bestScoresElement.innerHTML = "";

    Object.keys(levels).forEach(level => {
        const score = bestScores[level];
        const div = document.createElement("div");

        div.classList.add("score-item");

        if (score) {
            div.innerHTML = `
                <strong>${level.toUpperCase()}</strong><br>
                Moves: ${score.moves}<br>
                Time: ${formatTime(score.time)}
            `;
        } else {
            div.innerHTML = `
                <strong>${level.toUpperCase()}</strong><br>
                No score yet
            `;
        }

        bestScoresElement.appendChild(div);
    });
}

// Reset Game
function resetGame() {
    stopTimer();

    moves = 0;
    matchedPairs = 0;
    seconds = 0;
    flippedCards = [];
    lockBoard = false;
    gameStarted = false;

    messageElement.textContent = "";
    movesElement.textContent = "0";
    timerElement.textContent = "00:00";

    pairsElement.textContent =
        `0 / ${levels[currentLevel]}`;

    createCards();
}

// Events
restartBtn.addEventListener("click", resetGame);

levelSelect.addEventListener("change", () => {
    currentLevel = levelSelect.value;
    resetGame();
});

// Initialize Game
currentLevel = levelSelect.value;

resetGame();
displayBestScores();
