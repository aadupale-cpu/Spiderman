const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Game state
let width = 0;
let height = 0;
let groundY = 0;
let player = {
  x: 100,
  y: 0,
  width: 30,
  height: 40,
  velocityX: 0,
  velocityY: 0,
  onGround: false,
  color: '#c41e3a'
};
let buildings = [];
let keys = {};
let lastTime = 0;
let gameRunning = true;

// Constants
const GRAVITY = 0.5;
const MOVE_SPEED = 5;
const JUMP_FORCE = -12;
const BUILDING_COUNT = 8;
const BUILDING_MIN_WIDTH = 60;
const BUILDING_MAX_WIDTH = 120;
const BUILDING_MIN_HEIGHT = 150;
const BUILDING_MAX_HEIGHT = 350;

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;
  groundY = height - 50;
  
  // Initialize player position
  player.y = groundY - player.height;
  
  // Generate buildings
  generateBuildings();
}

function generateBuildings() {
  buildings = [];
  let currentX = 0;
  
  for (let i = 0; i < BUILDING_COUNT; i++) {
    const buildingWidth = BUILDING_MIN_WIDTH + Math.random() * (BUILDING_MAX_WIDTH - BUILDING_MIN_WIDTH);
    const buildingHeight = BUILDING_MIN_HEIGHT + Math.random() * (BUILDING_MAX_HEIGHT - BUILDING_MIN_HEIGHT);
    const x = currentX + 50 + Math.random() * 100;
    
    buildings.push({
      x: x,
      y: groundY - buildingHeight,
      width: buildingWidth,
      height: buildingHeight,
      color: `hsl(220, 20%, ${15 + Math.random() * 15}%)`,
      windowColor: Math.random() > 0.5 ? '#ffd700' : '#3a3f4a'
    });
    
    currentX = x + buildingWidth;
  }
}

function handleInput() {
  if (keys['ArrowLeft'] || keys['KeyA']) {
    player.velocityX = -MOVE_SPEED;
  } else if (keys['ArrowRight'] || keys['KeyD']) {
    player.velocityX = MOVE_SPEED;
  } else {
    player.velocityX = 0;
  }
  
  if ((keys['ArrowUp'] || keys['KeyW'] || keys['Space']) && player.onGround) {
    player.velocityY = JUMP_FORCE;
    player.onGround = false;
  }
}

function updatePlayer() {
  // Apply gravity
  player.velocityY += GRAVITY;
  
  // Update position
  player.x += player.velocityX;
  player.y += player.velocityY;
  
  // Ground collision
  if (player.y + player.height >= groundY) {
    player.y = groundY - player.height;
    player.velocityY = 0;
    player.onGround = true;
  }
  
  // Building collisions
  for (const building of buildings) {
    // Check if player is horizontally overlapping with building
    const playerRight = player.x + player.width;
    const playerBottom = player.y + player.height;
    const buildingRight = building.x + building.width;
    const buildingBottom = building.y + building.height;
    
    if (playerRight > building.x && player.x < buildingRight) {
      // Landing on top of building
      if (playerBottom > building.y && playerBottom < building.y + 20 && player.velocityY > 0) {
        player.y = building.y - player.height;
        player.velocityY = 0;
        player.onGround = true;
      }
      // Hitting side of building
      else if (player.y < buildingBottom && playerBottom > building.y) {
        if (player.velocityX > 0 && playerRight > building.x && player.x < building.x) {
          player.x = building.x - player.width;
          player.velocityX = 0;
        } else if (player.velocityX < 0 && player.x < buildingRight && playerRight > buildingRight) {
          player.x = buildingRight;
          player.velocityX = 0;
        }
      }
    }
  }
  
  // Keep player in bounds horizontally
  if (player.x < 0) player.x = 0;
  if (player.x + player.width > width) player.x = width - player.width;
}

function drawGround() {
  ctx.fillStyle = '#151a24';
  ctx.fillRect(0, groundY, width, height - groundY);
  
  // Ground detail line
  ctx.fillStyle = '#1e2533';
  ctx.fillRect(0, groundY, width, 4);
}

function drawBuildings() {
  for (const building of buildings) {
    // Building base
    ctx.fillStyle = building.color;
    ctx.fillRect(building.x, building.y, building.width, building.height);
    
    // Windows
    const windowSize = 8;
    const windowGap = 4;
    const cols = Math.floor(building.width / (windowSize + windowGap));
    const rows = Math.floor(building.height / (windowSize + windowGap));
    
    for (let col = 0; col < cols; col++) {
      for (let row = 0; row < rows; row++) {
        const wx = building.x + windowGap + col * (windowSize + windowGap);
        const wy = building.y + windowGap + row * (windowSize + windowGap);
        
        // Random lit/unlit windows
        ctx.fillStyle = Math.random() > 0.7 ? '#ffd700' : '#3a3f4a';
        ctx.fillRect(wx, wy, windowSize, windowSize);
      }
    }
    
    // Building outline
    ctx.strokeStyle = '#2a3344';
    ctx.lineWidth = 2;
    ctx.strokeRect(building.x, building.y, building.width, building.height);
  }
}

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
  
  // Body (triangle/spider shape)
  ctx.fillStyle = player.color;
  ctx.beginPath();
  ctx.moveTo(0, -player.height / 2); // Top point
  ctx.lineTo(-player.width / 2, player.height / 2); // Bottom left
  ctx.lineTo(player.width / 2, player.height / 2); // Bottom right
  ctx.closePath();
  ctx.fill();
  
  // Eyes
  ctx.fillStyle = '#ffffff';
  const eyeOffset = 6;
  const eyeSize = 5;
  ctx.beginPath();
  ctx.arc(-eyeOffset, -5, eyeSize, 0, Math.PI * 2);
  ctx.arc(eyeOffset, -5, eyeSize, 0, Math.PI * 2);
  ctx.fill();
  
  // Eye pupils
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(-eyeOffset, -5, 2, 0, Math.PI * 2);
  ctx.arc(eyeOffset, -5, 2, 0, Math.PI * 2);
  ctx.fill();
  
  // Web shooter indicator (small line)
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, player.height / 2);
  ctx.lineTo(0, player.height / 2 + 10);
  ctx.stroke();
  
  ctx.restore();
}

function drawBackground() {
  // Sky gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, groundY);
  gradient.addColorStop(0, '#0a0e17');
  gradient.addColorStop(0.5, '#151a24');
  gradient.addColorStop(1, '#1e2533');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, groundY);
  
  // Simple stars
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 50; i++) {
    const x = (i * 127 + 37) % width;
    const y = (i * 89 + 13) % (groundY - 50);
    const size = (i % 3) + 1;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function render() {
  // Clear canvas
  ctx.clearRect(0, 0, width, height);
  
  // Draw layers back to front
  drawBackground();
  drawBuildings();
  drawGround();
  drawPlayer();
}

function gameLoop(timestamp) {
  if (!gameRunning) return;
  
  const deltaTime = timestamp - lastTime;
  lastTime = timestamp;
  
  handleInput();
  updatePlayer();
  render();
  
  requestAnimationFrame(gameLoop);
}

// Event listeners
window.addEventListener('resize', resize);

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  // Prevent default for game keys
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
    e.preventDefault();
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

// Touch controls for mobile
const touchShoot = document.getElementById('touchShoot');
if (touchShoot) {
  touchShoot.addEventListener('touchstart', (e) => {
    e.preventDefault();
    keys['Space'] = true;
  });
  touchShoot.addEventListener('touchend', (e) => {
    e.preventDefault();
    keys['Space'] = false;
  });
}

// Start screen handling
const startBtn = document.getElementById('startBtn');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const restartBtn = document.getElementById('restartBtn');
const touchControls = document.getElementById('touchControls');

function startGame() {
  startScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  touchControls.classList.remove('hidden');
  gameRunning = true;
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

function gameOver() {
  gameRunning = false;
  gameOverScreen.classList.remove('hidden');
  touchControls.classList.add('hidden');
  
  const finalScore = document.getElementById('finalScore');
  const displayBest = document.getElementById('displayBest');
  const bestScore = localStorage.getItem('spidermanBest') || 0;
  
  finalScore.textContent = Math.floor(player.x / 10);
  displayBest.textContent = bestScore;
}

if (startBtn) {
  startBtn.addEventListener('click', startGame);
}

if (restartBtn) {
  restartBtn.addEventListener('click', () => {
    // Reset player
    player.x = 100;
    player.y = groundY - player.height;
    player.velocityX = 0;
    player.velocityY = 0;
    startGame();
  });
}

// Initialize
resize();
// Don't start game loop yet - wait for start button

// Show touch controls on mobile
if ('ontouchstart' in window) {
  touchControls.classList.remove('hidden');
}