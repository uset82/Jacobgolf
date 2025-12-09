// Hent canvas og kontekst
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- NIVÅER ---
// Hvert nivå har: ball startposisjon, hull posisjon, og hindringer

const levels = [
    // NIVÅ 1 - Enkelt (ingen hindringer)
    {
        name: "Nivå 1: Oppvarming",
        ballStart: { x: 100, y: 300 },
        hole: { x: 700, y: 300 },
        obstacles: []
    },
    // NIVÅ 2 - En stein i veien
    {
        name: "Nivå 2: Steinen",
        ballStart: { x: 100, y: 300 },
        hole: { x: 700, y: 300 },
        obstacles: [
            { type: 'rock', x: 400, y: 300, radius: 40, color: '#666' }
        ]
    },
    // NIVÅ 3 - Flere hindringer
    {
        name: "Nivå 3: Labyrinten",
        ballStart: { x: 100, y: 100 },
        hole: { x: 700, y: 500 },
        obstacles: [
            { type: 'rock', x: 300, y: 200, radius: 50, color: '#666' },
            { type: 'rock', x: 500, y: 400, radius: 45, color: '#666' },
            { type: 'water', x: 200, y: 400, width: 150, height: 100, color: '#4488ff' }
        ]
    },
    // NIVÅ 4 - Avansert
    {
        name: "Nivå 4: Mesterskapet",
        ballStart: { x: 100, y: 550 },
        hole: { x: 700, y: 50 },
        obstacles: [
            { type: 'rock', x: 250, y: 450, radius: 35, color: '#666' },
            { type: 'rock', x: 400, y: 300, radius: 55, color: '#666' },
            { type: 'rock', x: 550, y: 150, radius: 40, color: '#666' },
            { type: 'water', x: 100, y: 200, width: 120, height: 80, color: '#4488ff' },
            { type: 'sand', x: 500, y: 350, width: 100, height: 100, color: '#f4d03f' }
        ]
    },
    // NIVÅ 5 - Bonus
    {
        name: "Nivå 5: Bonus!",
        ballStart: { x: 400, y: 550 },
        hole: { x: 400, y: 50 },
        obstacles: [
            { type: 'rock', x: 200, y: 300, radius: 60, color: '#666' },
            { type: 'rock', x: 600, y: 300, radius: 60, color: '#666' },
            { type: 'water', x: 350, y: 250, width: 100, height: 100, color: '#4488ff' }
        ]
    }
];

let currentLevel = 0;

// --- SPILLVARIABLER ---

// Ballen
const ball = {
    x: 100,
    y: 300,
    radius: 10,
    color: 'white',
    vx: 0,
    vy: 0,
    friction: 0.98
};

// Hullet
const hole = {
    x: 700,
    y: 300,
    radius: 15,
    color: '#1a1a1a'
};

// Mus / Input
let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;
let dragCurrentX = 0;
let dragCurrentY = 0;

// Spillstatus
let gameState = 'playing'; // 'playing', 'won', 'water' (falt i vann)
let strokes = 0; // Antall slag

// --- LAST NIVÅ ---
function loadLevel(levelIndex) {
    const level = levels[levelIndex];

    // Sett ball startposisjon
    ball.x = level.ballStart.x;
    ball.y = level.ballStart.y;
    ball.vx = 0;
    ball.vy = 0;

    // Sett hull posisjon
    hole.x = level.hole.x;
    hole.y = level.hole.y;

    // Reset status
    gameState = 'playing';
    strokes = 0;

    // Oppdater nivånavn i HTML
    document.getElementById('level-name').textContent = level.name;
}

// --- FUNKSJONER ---

function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = ball.color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#333';
    ctx.stroke();
    ctx.closePath();
}

function drawHole() {
    ctx.beginPath();
    ctx.arc(hole.x, hole.y, hole.radius, 0, Math.PI * 2);
    ctx.fillStyle = hole.color;
    ctx.fill();
    ctx.closePath();

    // Tegn flagg (pynt)
    ctx.beginPath();
    ctx.moveTo(hole.x, hole.y);
    ctx.lineTo(hole.x, hole.y - 60);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'white';
    ctx.stroke();

    ctx.fillStyle = 'red';
    ctx.fillRect(hole.x, hole.y - 60, 25, 15);
    ctx.closePath();
}

function drawObstacles() {
    const level = levels[currentLevel];

    for (const obs of level.obstacles) {
        if (obs.type === 'rock') {
            // Tegn stein (sirkel)
            ctx.beginPath();
            ctx.arc(obs.x, obs.y, obs.radius, 0, Math.PI * 2);
            ctx.fillStyle = obs.color;
            ctx.fill();
            ctx.strokeStyle = '#444';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.closePath();

            // Legg til litt 3D-effekt
            ctx.beginPath();
            ctx.arc(obs.x - obs.radius * 0.3, obs.y - obs.radius * 0.3, obs.radius * 0.2, 0, Math.PI * 2);
            ctx.fillStyle = '#888';
            ctx.fill();
            ctx.closePath();

        } else if (obs.type === 'water') {
            // Tegn vann (rektangel med bølger)
            ctx.fillStyle = obs.color;
            ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
            ctx.strokeStyle = '#2266cc';
            ctx.lineWidth = 2;
            ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);

            // Tegn bølger
            ctx.strokeStyle = 'rgba(255,255,255,0.5)';
            ctx.beginPath();
            for (let i = 0; i < 3; i++) {
                const waveY = obs.y + 20 + i * 25;
                ctx.moveTo(obs.x + 10, waveY);
                ctx.quadraticCurveTo(obs.x + obs.width / 4, waveY - 10, obs.x + obs.width / 2, waveY);
                ctx.quadraticCurveTo(obs.x + obs.width * 3 / 4, waveY + 10, obs.x + obs.width - 10, waveY);
            }
            ctx.stroke();
            ctx.closePath();

        } else if (obs.type === 'sand') {
            // Tegn sand (bremser ballen)
            ctx.fillStyle = obs.color;
            ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
            ctx.strokeStyle = '#c9a227';
            ctx.lineWidth = 2;
            ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);

            // Prikker for tekstur
            ctx.fillStyle = '#d4b545';
            for (let i = 0; i < 15; i++) {
                const dotX = obs.x + Math.random() * obs.width;
                const dotY = obs.y + Math.random() * obs.height;
                ctx.beginPath();
                ctx.arc(dotX, dotY, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
}

function drawAimLine() {
    if (isDragging && gameState === 'playing') {
        ctx.beginPath();
        ctx.moveTo(ball.x, ball.y);
        const dx = dragStartX - dragCurrentX;
        const dy = dragStartY - dragCurrentY;
        ctx.lineTo(ball.x + dx, ball.y + dy);
        ctx.strokeStyle = 'yellow';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.closePath();
    }
}

function checkObstacleCollisions() {
    const level = levels[currentLevel];

    for (const obs of level.obstacles) {
        if (obs.type === 'rock') {
            // Sirkel-kollisjon
            const dx = ball.x - obs.x;
            const dy = ball.y - obs.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < ball.radius + obs.radius) {
                // Sprett tilbake
                const angle = Math.atan2(dy, dx);
                const overlap = ball.radius + obs.radius - dist;

                // Flytt ballen ut av steinen
                ball.x += Math.cos(angle) * overlap;
                ball.y += Math.sin(angle) * overlap;

                // Reflekter hastighet
                const normalX = Math.cos(angle);
                const normalY = Math.sin(angle);
                const dotProduct = ball.vx * normalX + ball.vy * normalY;

                ball.vx -= 2 * dotProduct * normalX;
                ball.vy -= 2 * dotProduct * normalY;

                // Tap litt fart ved kollisjon
                ball.vx *= 0.8;
                ball.vy *= 0.8;
            }

        } else if (obs.type === 'water') {
            // Rektangel-kollisjon
            if (ball.x > obs.x && ball.x < obs.x + obs.width &&
                ball.y > obs.y && ball.y < obs.y + obs.height) {
                // Falt i vannet! Restart nivå
                gameState = 'water';
                ball.vx = 0;
                ball.vy = 0;
            }

        } else if (obs.type === 'sand') {
            // Sand bremser ballen
            if (ball.x > obs.x && ball.x < obs.x + obs.width &&
                ball.y > obs.y && ball.y < obs.y + obs.height) {
                ball.vx *= 0.95; // Ekstra friksjon
                ball.vy *= 0.95;
            }
        }
    }
}

function updatePhysics() {
    if (gameState !== 'playing') return;

    ball.x += ball.vx;
    ball.y += ball.vy;

    ball.vx *= ball.friction;
    ball.vy *= ball.friction;

    if (Math.abs(ball.vx) < 0.1) ball.vx = 0;
    if (Math.abs(ball.vy) < 0.1) ball.vy = 0;

    // Kollisjon med vegger
    if (ball.x - ball.radius < 0) {
        ball.x = ball.radius;
        ball.vx = -ball.vx;
    }
    if (ball.x + ball.radius > canvas.width) {
        ball.x = canvas.width - ball.radius;
        ball.vx = -ball.vx;
    }
    if (ball.y - ball.radius < 0) {
        ball.y = ball.radius;
        ball.vy = -ball.vy;
    }
    if (ball.y + ball.radius > canvas.height) {
        ball.y = canvas.height - ball.radius;
        ball.vy = -ball.vy;
    }

    // Sjekk hindringer
    checkObstacleCollisions();

    // Sjekk om ballen er i hullet
    const dx = ball.x - hole.x;
    const dy = ball.y - hole.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // FIKSERT: Lettere å treffe hullet - ballen trenger bare å være nær nok
    if (distance < hole.radius && Math.abs(ball.vx) < 3 && Math.abs(ball.vy) < 3) {
        gameState = 'won';
        ball.vx = 0;
        ball.vy = 0;
        ball.x = hole.x;
        ball.y = hole.y;
        console.log('DU VANT! Nivå ' + (currentLevel + 1) + ' fullført!');
    }
}

function drawUI() {
    // Tegn slag-teller
    ctx.fillStyle = 'white';
    ctx.font = '20px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('Slag: ' + strokes, 10, 30);

    // Tegn nivå
    ctx.textAlign = 'right';
    ctx.fillText('Nivå ' + (currentLevel + 1) + ' / ' + levels.length, canvas.width - 10, 30);
}

function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawObstacles();
    drawHole();
    drawBall();
    drawAimLine();
    drawUI();

    // Vinn-melding
    if (gameState === 'won') {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.font = '50px Arial';
        ctx.fillStyle = 'yellow';
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.textAlign = 'center';
        ctx.strokeText('🎉 DU KLARTE DET! 🎉', canvas.width / 2, canvas.height / 2 - 30);
        ctx.fillText('🎉 DU KLARTE DET! 🎉', canvas.width / 2, canvas.height / 2 - 30);

        ctx.font = '25px Arial';
        ctx.fillStyle = 'white';
        ctx.fillText('Slag brukt: ' + strokes, canvas.width / 2, canvas.height / 2 + 20);

        if (currentLevel < levels.length - 1) {
            ctx.fillText('Klikk for neste nivå →', canvas.width / 2, canvas.height / 2 + 60);
        } else {
            ctx.fillStyle = 'lime';
            ctx.fillText('🏆 DU FULLFØRTE ALLE NIVÅER! 🏆', canvas.width / 2, canvas.height / 2 + 60);
            ctx.fillStyle = 'white';
            ctx.font = '18px Arial';
            ctx.fillText('Klikk for å spille på nytt', canvas.width / 2, canvas.height / 2 + 95);
        }
    }

    // Falt i vann melding
    if (gameState === 'water') {
        ctx.fillStyle = 'rgba(0,50,100,0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.font = '40px Arial';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText('💦 PLASK! Du falt i vannet! 💦', canvas.width / 2, canvas.height / 2);

        ctx.font = '20px Arial';
        ctx.fillText('Klikk for å prøve igjen', canvas.width / 2, canvas.height / 2 + 50);
    }
}

function gameLoop() {
    updatePhysics();
    drawGame();
    requestAnimationFrame(gameLoop);
}

// --- INPUT HANDLERS ---

function getClientPosition(evt) {
    if (evt.touches && evt.touches.length > 0) {
        return { clientX: evt.touches[0].clientX, clientY: evt.touches[0].clientY };
    }
    if (evt.changedTouches && evt.changedTouches.length > 0) {
        return { clientX: evt.changedTouches[0].clientX, clientY: evt.changedTouches[0].clientY };
    }
    return { clientX: evt.clientX, clientY: evt.clientY };
}

function getCanvasCoordinates(evt) {
    const { clientX, clientY } = getClientPosition(evt);
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
    };
}

function startAim(evt) {
    if (gameState === 'won') {
        // Go to the next level
        if (currentLevel < levels.length - 1) {
            currentLevel++;
        } else {
            currentLevel = 0; // Restart from level 1
        }
        loadLevel(currentLevel);
        return;
    }

    if (gameState === 'water') {
        // Restart same level
        loadLevel(currentLevel);
        return;
    }

    // Start aiming when the ball is almost still
    if (Math.abs(ball.vx) < 0.5 && Math.abs(ball.vy) < 0.5) {
        const pos = getCanvasCoordinates(evt);

        // Always start drag from the ball position
        isDragging = true;
        dragStartX = ball.x;
        dragStartY = ball.y;
        dragCurrentX = pos.x;
        dragCurrentY = pos.y;
    }
}

function moveAim(evt) {
    if (!isDragging) return;

    const pos = getCanvasCoordinates(evt);
    dragCurrentX = pos.x;
    dragCurrentY = pos.y;

    if (evt.cancelable) evt.preventDefault();
}

function releaseAim(evt) {
    if (!isDragging) return;

    const pos = getCanvasCoordinates(evt);
    dragCurrentX = pos.x;
    dragCurrentY = pos.y;
    isDragging = false;

    const dx = dragStartX - dragCurrentX;
    const dy = dragStartY - dragCurrentY;

    const forceMultiplier = 0.15;

    ball.vx = dx * forceMultiplier;
    ball.vy = dy * forceMultiplier;

    strokes++; // Tell slag

    if (evt.cancelable) evt.preventDefault();
}

canvas.addEventListener('mousedown', startAim);
canvas.addEventListener('mousemove', moveAim);
canvas.addEventListener('mouseup', releaseAim);
canvas.addEventListener('mouseleave', releaseAim);

canvas.addEventListener('touchstart', (e) => {
    startAim(e);
    if (e.cancelable) e.preventDefault();
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
    moveAim(e);
    if (e.cancelable) e.preventDefault();
}, { passive: false });

canvas.addEventListener('touchend', (e) => {
    releaseAim(e);
    if (e.cancelable) e.preventDefault();
}, { passive: false });

canvas.addEventListener('touchcancel', (e) => {
    releaseAim(e);
    if (e.cancelable) e.preventDefault();
}, { passive: false });

// --- START SPILLET ---
loadLevel(0);
gameLoop();
