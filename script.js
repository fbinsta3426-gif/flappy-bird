// Improved Flappy Bird game script
const MOVE_SPEED = 3;
const GRAVITY = 0.5;
const JUMP = -8;
const PIPE_GAP = 35; // in vh units (matches original CSS style)
const PIPE_SPAWN_RATE = 120; // frames between pipe spawns

const bird = document.querySelector('.bird');
const img = document.getElementById('bird-1');
const sound_point = new Audio('sounds effect/point.mp3');
const sound_die = new Audio('sounds effect/die.mp3');

const backgroundEl = document.querySelector('.background');
const score_val = document.querySelector('.score_val');
const message = document.querySelector('.message');
const score_title = document.querySelector('.score_title');

let game_state = 'Start';
let bird_dy = 0;
let score = 0;
let frames = 0;
let pipePairs = []; // { id, topEl, bottomEl, left, scored }
let nextPairId = 1;

img.style.display = 'none';
message.classList.add('messageStyle');

function resetGame() {
    // remove existing pipes
    pipePairs.forEach(p => { p.topEl.remove(); p.bottomEl.remove(); });
    pipePairs = [];
    nextPairId = 1;
    score = 0;
    score_val.innerHTML = '0';
}

function startGame() {
    resetGame();
    img.style.display = 'block';
    bird.style.top = '40vh';
    bird_dy = 0;
    frames = 0;
    game_state = 'Play';
    message.innerHTML = '';
    score_title.innerHTML = 'Score : ';
    message.classList.remove('messageStyle');
    requestAnimationFrame(gameLoop);
}

function endGame() {
    game_state = 'End';
    message.innerHTML = '<span style="color:red">Game Over</span><br>Press Enter To Restart';
    message.classList.add('messageStyle');
    img.style.display = 'none';
    sound_die.play();
}

document.addEventListener('keydown', (e) => {
    if ((e.key === 'ArrowUp' || e.key === ' ') && game_state === 'Play') {
        img.src = 'images/Bird-2.png';
        bird_dy = JUMP;
    }

    if (e.key === 'Enter' && game_state !== 'Play') {
        startGame();
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowUp' || e.key === ' ') img.src = 'images/Bird.png';
});

function spawnPipePair() {
    const id = nextPairId++;
    const pipe_posi = Math.floor(Math.random() * 43) + 8; // as vh used in original

    const topPipe = document.createElement('div');
    topPipe.className = 'pipe_sprite';
    topPipe.style.top = (pipe_posi - 70) + 'vh';
    topPipe.style.left = '100vw';

    const bottomPipe = document.createElement('div');
    bottomPipe.className = 'pipe_sprite';
    bottomPipe.style.top = (pipe_posi + PIPE_GAP) + 'vh';
    bottomPipe.style.left = '100vw';
    bottomPipe.dataset.increaseScore = '1';

    document.body.appendChild(topPipe);
    document.body.appendChild(bottomPipe);

    pipePairs.push({ id, topEl: topPipe, bottomEl: bottomPipe, scored: false });
}

function rectsOverlap(a, b) {
    return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
}

function gameLoop() {
    if (game_state !== 'Play') return;
    frames++;

    // spawn pipes
    if (frames % PIPE_SPAWN_RATE === 0) spawnPipePair();

    // move and update pipes
    for (let i = pipePairs.length - 1; i >= 0; i--) {
        const pair = pipePairs[i];
        // compute current left in px by reading one element
        const rect = pair.bottomEl.getBoundingClientRect();
        const newLeft = rect.left - MOVE_SPEED;
        pair.topEl.style.left = newLeft + 'px';
        pair.bottomEl.style.left = newLeft + 'px';

        // remove if off-screen
        if (rect.right <= 0) {
            pair.topEl.remove();
            pair.bottomEl.remove();
            pipePairs.splice(i, 1);
            continue;
        }
    }

    // bird physics
    bird_dy += GRAVITY;
    const birdRect = bird.getBoundingClientRect();
    let newTop = birdRect.top + bird_dy;
    const bgRect = backgroundEl.getBoundingClientRect();

    if (newTop <= 0 || birdRect.bottom >= bgRect.bottom) {
        endGame();
        return;
    }

    bird.style.top = newTop + 'px';

    // collision and scoring
    for (const pair of pipePairs) {
        const topRect = pair.topEl.getBoundingClientRect();
        const bottomRect = pair.bottomEl.getBoundingClientRect();
        const currentBirdRect = bird.getBoundingClientRect();

        if (rectsOverlap(currentBirdRect, topRect) || rectsOverlap(currentBirdRect, bottomRect)) {
            endGame();
            return;
        }

        // score when bird passes the pipes (use bottom pipe as reference)
        if (!pair.scored && bottomRect.right < currentBirdRect.left) {
            pair.scored = true;
            score++;
            score_val.innerHTML = score;
            sound_point.play();
        }
    }

    requestAnimationFrame(gameLoop);
}

// show initial instructions
message.innerHTML = 'Enter To Start Game <p><span style="color: rgb(192, 74, 221);">&uarr;</span> ArrowUp to Control</p>';
