const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startMenu = document.getElementById('start-menu');
const startBtn = document.getElementById('start-btn');
const uiLayer = document.getElementById('ui-layer');
const recipeHint = document.getElementById('recipe-hint');

canvas.width = 800;
canvas.height = 600;

// Game State
let gameActive = false;
let score = 0;
let timeLeft = 60;
let currentLevel = 1;
let requiredScore = 30;
let plate = [];

// Assets (Images)
const images = {};
const assets = {
    bg: 'https://img.freepik.com',
    bun: 'https://cdn-icons-png.flaticon.com',
    meat: 'https://cdn-icons-png.flaticon.com',
    tomato: 'https://cdn-icons-png.flaticon.com',
    cheese: 'https://cdn-icons-png.flaticon.com',
    lettuce: 'https://cdn-icons-png.flaticon.com'
};

// Ingredient Positions
const ingredients = [
    { name: 'bun', x: 50, y: 480, img: 'bun' },
    { name: 'meat', x: 160, y: 480, img: 'meat' },
    { name: 'tomato', x: 270, y: 480, img: 'tomato' },
    { name: 'cheese', x: 380, y: 480, img: 'cheese' },
    { name: 'lettuce', x: 490, y: 480, img: 'lettuce' }
];

// Load Images
let loadedCount = 0;
for (let key in assets) {
    images[key] = new Image();
    images[key].src = assets[key];
    images[key].onload = () => {
        loadedCount++;
        if (loadedCount === Object.keys(assets).length) draw();
    };
}

function draw() {
    ctx.drawImage(images.bg, 0, 0, 800, 600);

    // Draw Cooking Counter
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, 450, 800, 150);

    // Draw Ingredient Stations (Unlock more with levels)
    const unlockLimit = currentLevel + 2;
    for (let i = 0; i < Math.min(unlockLimit, ingredients.length); i++) {
        let ing = ingredients[i];
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.roundRect(ing.x, ing.y, 80, 80, 15);
        ctx.fill();
        ctx.drawImage(images[ing.img], ing.x + 10, ing.y + 10, 60, 60);
    }

    // Draw Assembly Plate
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.beginPath();
    ctx.ellipse(400, 320, 110, 45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw Stacked Ingredients
    plate.forEach((ing, index) => {
        ctx.drawImage(images[ing.img], 355, 250 - (index * 20), 90, 70);
    });
}

// Start Game Logic
startBtn.addEventListener('click', () => {
    startMenu.style.display = 'none';
    uiLayer.style.display = 'block';
    recipeHint.style.display = 'block';
    gameActive = true;
    startTimer();
});

canvas.addEventListener('mousedown', (e) => {
    if (!gameActive) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const unlockLimit = currentLevel + 2;
    for (let i = 0; i < Math.min(unlockLimit, ingredients.length); i++) {
        let ing = ingredients[i];
        if (mx > ing.x && mx < ing.x + 80 && my > ing.y && my < ing.y + 80) {
            document.getElementById('sound-pick').currentTime = 0;
            document.getElementById('sound-pick').play();
            plate.push(ing);
            
            let goalCount = currentLevel === 1 ? 3 : 4;
            if (plate.length === goalCount) {
                setTimeout(completeDish, 300);
            }
            draw();
        }
    }
});

function completeDish() {
    document.getElementById('sound-serve').play();
    score += 10;
    document.getElementById('score').innerText = score;
    plate = [];
    
    if (score >= requiredScore) {
        currentLevel++;
        requiredScore += 50;
        timeLeft += 20;
        document.getElementById('current-level').innerText = currentLevel;
        document.getElementById('target-score').innerText = requiredScore;
        document.getElementById('dish-name').innerText = "Grand Deluxe Burger";
        alert("🎉 LEVEL UP! Get ready for Level " + currentLevel);
    }
    draw();
}

function startTimer() {
    const timerId = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            document.getElementById('timer').innerText = timeLeft;
        } else {
            clearInterval(timerId);
            gameActive = false;
            alert("⏰ TIME OVER! Your Chef Rank: " + score + " Points");
            location.reload();
        }
    }, 1000);
}
