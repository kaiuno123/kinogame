// ====================================
// Vampire Survival Browser - Game Logic
// ====================================

// ========== Constants ==========
// ========== Constants ==========
// CANVAS_WIDTH/HEIGHT removed - using canvas.width/height dynamically
const GAME_DURATION = 20 * 60; // 20 minutes in seconds

// Player constants
const PLAYER_SIZE = 64;
const PLAYER_HITBOX_RADIUS = 28;
const PLAYER_SPEED = 200;
const PLAYER_MAX_HP = 100;
const DASH_DURATION = 0.2;
const DASH_COOLDOWN = 5.0;
const DASH_SPEED_MULTIPLIER = 4.0;

// Enemy constants
const ENEMY_SIZE = 48;
const ENEMY_HITBOX_RADIUS = 16;
const ENEMY_HP = 20;
const ENEMY_SPEED_RATIO = 0.8;
const ENEMY_DAMAGE = 10;
const ENEMY_DAMAGE_COOLDOWN = 1.0; // seconds

// Strong Enemy constants
const STRONG_ENEMY_HP = 80;
const STRONG_ENEMY_DAMAGE = 30;
const STRONG_ENEMY_SPEED_RATIO = 0.8;
const STRONG_ENEMY_SIZE = 80;
const STRONG_ENEMY_INTERVAL = 120; // 2 minutes in seconds

// Fast Enemy constants
const FAST_ENEMY_HP = 20;
const FAST_ENEMY_DAMAGE = 20;
const FAST_ENEMY_SPEED_RATIO = 1.5;
const FAST_ENEMY_INTERVAL = 60; // 1 minute in seconds

// Shooter Enemy constants
const SHOOTER_ENEMY_HP = 90;
const SHOOTER_ENEMY_CONTACT_DAMAGE = 5;
const SHOOTER_ENEMY_SPEED_RATIO = 0.5;
const SHOOTER_ENEMY_INTERVAL = 20; // 20 seconds
const SHOOTER_ENEMY_SIZE = 56;
const PROJECTILE_DAMAGE = 15;
const PROJECTILE_SPEED_RATIO = 1.0; // Same as player speed
const PROJECTILE_SIZE = 24;
const SHOOT_INTERVAL = 2.0;

// YAJU Enemy constants (replaces normal enemies after 6 minutes)
const YAJU_ENEMY_HP = 200;
const YAJU_ENEMY_CONTACT_DAMAGE = 50;
const YAJU_ENEMY_SPEED_RATIO = 1.0; // 100% of player speed
const YAJU_ENEMY_SIZE = 56;
const YAJU_PROJECTILE_DAMAGE = 30;
const YAJU_SPAWN_TIME = 360; // 6 minutes in seconds

// GOJO Enemy constants (spawns after 4 minutes, every 20 seconds)
const GOJO_ENEMY_HP = 50;
const GOJO_ENEMY_CONTACT_DAMAGE = 10;
const GOJO_ENEMY_SPEED_RATIO = 0.6; // 60% of player speed
const GOJO_ENEMY_SIZE = 56;
const GOJO_ENEMY_INTERVAL = 20; // 20 seconds
const GOJO_SPAWN_TIME = 240; // 4 minutes in seconds
const MURA_PROJECTILE_DAMAGE = 40;
const MURA_PROJECTILE_SIZE = 48; // 2x potato size (24 * 2)
const MURA_PROJECTILE_SPEED_RATIO = 1.0;

// Weapon constants (Katana)
const WEAPON_DAMAGE = 10;
const WEAPON_INTERVAL = 0.6;
const WEAPON_RADIUS = 80;
const WEAPON_ANGLE = Math.PI * 2; // 360 degrees (full circle)
const WEAPON_PIERCE = 999; // Hit all enemies in range
const SPECIAL_ATTACK_INTERVAL = 5.0;

// Experience constants
const EXP_ORB_SIZE = 12;
const EXP_ORB_VALUE = 10;
const EXP_PICKUP_RADIUS = 30;

// Spawn constants
const INITIAL_SPAWN_INTERVAL = 2.0;
const MIN_SPAWN_INTERVAL = 0.3;
const SPAWN_INTERVAL_DECREASE = 0.05;

// ========== Game State ==========
let gameState = 'title'; // title, playing, levelup, result
let canvas, ctx;
let lastTime = 0;
let gameTime = 0;
let score = 0;
let killCount = 0;
let musicVolume = 0.5;
let sfxVolume = 0.5;

// Assets
let playerImage = new Image();
let enemyImage = new Image();
let strongEnemyImage = new Image();
let fastEnemyImage = new Image();
let shooterEnemyImage = new Image();
let yajuEnemyImage = new Image();
let gojoEnemyImage = new Image();
let projectileImage = new Image();
let muraProjectileImage = new Image();
let sinaiImage = new Image();
let assetsLoaded = 0;
let backgroundImage = new Image();
let bgmPlayer = null;

// Player state
let player = {
    x: 0, // Will be set in init
    y: 0, // Will be set in init
    hp: PLAYER_MAX_HP,
    maxHp: PLAYER_MAX_HP,
    baseSpeed: PLAYER_SPEED,
    speed: PLAYER_SPEED,
    direction: 0, // radians, 0 = right
    level: 1,
    exp: 0,
    expToLevel: 100,
    damageCooldown: 0,
    invincibleTimer: 0,
    // Special Abilities State
    abilities: {
        dash: { unlocked: true, cooldown: 0, active: false, timer: 0, cooldown_reduction: 0 },
        shinai: { unlocked: false, timer: 0, count: 1 }
    }
};

// Weapon state
let weapon = {
    damage: WEAPON_DAMAGE,
    interval: WEAPON_INTERVAL,
    radius: WEAPON_RADIUS,
    angle: WEAPON_ANGLE,
    pierce: WEAPON_PIERCE,
    count: 1,
    cooldown: 0,
    specialTimer: SPECIAL_ATTACK_INTERVAL,
    attackEffects: []
};


// Shinai Constants
const SHINAI_SPEED = 400;
const SHINAI_SIZE = 32;
const SHINAI_DAMAGE = 300;
const SHINAI_INTERVAL = 2.0; // 2 seconds
const SHINAI_PIERCE = 999;

// Game objects
let enemies = [];
let expOrbs = [];

let enemyProjectiles = [];
let playerProjectiles = []; // Projectiles fired by player (e.g., Shinai)

// Input state
let keys = {
    up: false,
    down: false,
    left: false,
    right: false
};

// Spawn state
let spawnTimer = 0;
let spawnInterval = INITIAL_SPAWN_INTERVAL;
let nextStrongSpawnTime = STRONG_ENEMY_INTERVAL;
let nextFastSpawnTime = FAST_ENEMY_INTERVAL;
let nextShooterSpawnTime = SHOOTER_ENEMY_INTERVAL;
let nextGojoSpawnTime = GOJO_SPAWN_TIME;
let yajuSpawnActive = false; // Becomes true after 6 minutes

// Camera state (follows player)
// Camera state (follows player)
let camera = {
    x: 0,
    y: 0
};

// Joystick state
let joystick = {
    active: false,
    originX: 0,
    originY: 0,
    currentX: 0,
    currentY: 0,
    vector: { x: 0, y: 0 }, // Normalized vector
    id: null // Touch ID
};

// Background tile size (will be set after image loads)
let bgTileWidth = 512;
let bgTileHeight = 384;
let audioCtx; // Web Audio API context for BGM or other features if needed
const deathAudio = new Audio('assets/death.mp3'); // robust audio object
const attackAudio = new Audio('assets/attack.mp3'); // robust audio object
// Level up options
const LEVELUP_OPTIONS = [
    { id: 'attack', name: '攻撃力UP', desc: '攻撃力 +50%', apply: () => { weapon.damage *= 1.5; } },
    { id: 'speed', name: '攻撃速度UP', desc: '攻撃間隔 -25%', apply: () => { weapon.interval *= 0.75; } },
    { id: 'range', name: '攻撃範囲UP', desc: '攻撃範囲 +25%', apply: () => { weapon.radius *= 1.25; } },
    { id: 'heal', name: 'HP回復', desc: '最大HPの30%回復', apply: () => { player.hp = Math.min(player.maxHp, player.hp + player.maxHp * 0.3); } },
    { id: 'maxhp', name: '最大HP増加', desc: '最大HP +100', apply: () => { player.maxHp += 100; player.hp += 100; } },
    { id: 'move_speed', name: '移動速度UP', desc: '移動速度 +20%', apply: () => { player.baseSpeed *= 1.2; player.speed = player.baseSpeed; } },
    {
        id: 'shinai_count',
        name: '竹刀数UP',
        desc: '竹刀の数 +1',
        apply: () => {
            player.abilities.shinai.count++;
            player.abilities.shinai.unlocked = true; // Auto-unlock if upgrading count
        }
    }
];

// Special Ability Options
const SPECIAL_ABILITY_OPTIONS = [
    {
        id: 'shinai',
        name: '自動竹刀',
        desc: '5秒ごとに向いている方向に竹刀を投げる',
        apply: () => { player.abilities.shinai.unlocked = true; }
    }
];

// ========== Initialization ==========
function init() {
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');

    // Set initial size
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize player position to center
    player.x = canvas.width / 2;
    player.y = canvas.height / 2;

    // Load assets
    playerImage.onload = onAssetLoad;
    enemyImage.onload = onAssetLoad;
    strongEnemyImage.onload = onAssetLoad;
    fastEnemyImage.onload = onAssetLoad;
    shooterEnemyImage.onload = onAssetLoad;
    yajuEnemyImage.onload = onAssetLoad;
    gojoEnemyImage.onload = onAssetLoad;
    projectileImage.onload = onAssetLoad;
    muraProjectileImage.onload = onAssetLoad;
    sinaiImage.onload = onAssetLoad;
    backgroundImage.onload = onAssetLoad;
    playerImage.src = 'assets/player.png';
    enemyImage.src = 'assets/enemy.png';
    strongEnemyImage.src = 'assets/enemy_boss.png';
    fastEnemyImage.src = 'assets/enemy_fast.png';
    shooterEnemyImage.src = 'assets/kok.png';
    yajuEnemyImage.src = 'assets/yaju.png';
    gojoEnemyImage.src = 'assets/gojo.png';
    projectileImage.src = 'assets/potato.png';
    muraProjectileImage.src = 'assets/mura.png';
    sinaiImage.src = 'assets/sinai.png';
    backgroundImage.src = 'assets/background.png';

    // Setup event listeners
    setupEventListeners();
}

function onAssetLoad() {
    assetsLoaded++;
    if (assetsLoaded >= 11) {
        console.log('All assets loaded');
        // Set background tile size from actual image
        if (backgroundImage.naturalWidth > 0) {
            bgTileWidth = backgroundImage.naturalWidth;
            bgTileHeight = backgroundImage.naturalHeight;
        }
    }
}

function setupEventListeners() {
    // Keyboard input
    document.addEventListener('keydown', (e) => {
        handleKeyInput(e.code, true);
    });
    document.addEventListener('keyup', (e) => {
        handleKeyInput(e.code, false);
    });

    // Button clicks
    document.getElementById('start-btn').addEventListener('click', startGame);
    document.getElementById('retry-btn').addEventListener('click', startGame);
    document.getElementById('title-btn').addEventListener('click', showTitleScreen);
    document.getElementById('pause-btn').addEventListener('click', togglePause);
    document.getElementById('resume-btn').addEventListener('click', togglePause);

    // Volume sliders
    const bgmSlider = document.getElementById('bgm-volume');
    const sfxSlider = document.getElementById('sfx-volume');

    if (bgmSlider) {
        bgmSlider.addEventListener('input', (e) => {
            musicVolume = parseFloat(e.target.value);
            if (bgmPlayer) bgmPlayer.volume = musicVolume;
        });
    }

    if (sfxSlider) {
        sfxSlider.addEventListener('input', (e) => {
            sfxVolume = parseFloat(e.target.value);
        });
    }

    // Mobile Joystick controls
    setupJoystickControls();

    // Dash button
    const dashBtn = document.getElementById('dash-btn');
    // dashBtn.style.display = 'none'; // Commented out for testing/default unlock
    if (player.abilities.dash.unlocked) {
        dashBtn.style.display = 'flex';
    }
    dashBtn.addEventListener('click', performDash);
    dashBtn.addEventListener('touchstart', (e) => {
        e.preventDefault(); // Prevent ghost clicks and scrolling
        performDash();
    }, { passive: false });

    // Also bind Space key for dash
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space') performDash();
    });
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Update camera immediately if game is running to prevent glitches
    if (gameState === 'playing') {
        camera.x = player.x - canvas.width / 2;
        camera.y = player.y - canvas.height / 2;
    }
}

function setupJoystickControls() {
    const zone = document.getElementById('joystick-zone');
    const container = document.getElementById('joystick-container');
    const stick = container.querySelector('.joystick-stick');
    const MAX_RADIUS = 35; // Stick movement radius

    zone.addEventListener('touchstart', (e) => {
        e.preventDefault();
        // Only handle one touch for joystick
        if (joystick.active) return;

        const touch = e.changedTouches[0];
        joystick.id = touch.identifier;
        joystick.active = true;
        joystick.originX = touch.clientX;
        joystick.originY = touch.clientY;
        joystick.currentX = touch.clientX;
        joystick.currentY = touch.clientY;

        // Position joystick UI
        container.style.left = `${joystick.originX}px`;
        container.style.top = `${joystick.originY}px`;
        container.classList.add('active');

        // Reset stick position
        stick.style.transform = `translate(-50%, -50%)`;

        updateJoystickVector();
    }, { passive: false });

    zone.addEventListener('touchmove', (e) => {
        e.preventDefault();
        if (!joystick.active) return;

        // Find our touch
        for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === joystick.id) {
                const touch = e.changedTouches[i];
                joystick.currentX = touch.clientX;
                joystick.currentY = touch.clientY;

                // Calculate distance and angle
                const dx = joystick.currentX - joystick.originX;
                const dy = joystick.currentY - joystick.originY;
                const distance = Math.min(Math.sqrt(dx * dx + dy * dy), MAX_RADIUS);
                const angle = Math.atan2(dy, dx);

                // Visual update
                const moveX = Math.cos(angle) * distance;
                const moveY = Math.sin(angle) * distance;
                stick.style.transform = `translate(calc(-50% + ${moveX}px), calc(-50% + ${moveY}px))`;

                updateJoystickVector();
                break;
            }
        }
    }, { passive: false });

    const endJoystick = (e) => {
        e.preventDefault();
        if (!joystick.active) return;

        for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === joystick.id) {
                joystick.active = false;
                joystick.id = null;
                joystick.vector = { x: 0, y: 0 };
                container.classList.remove('active');
                break;
            }
        }
    };

    zone.addEventListener('touchend', endJoystick, { passive: false });
    zone.addEventListener('touchcancel', endJoystick, { passive: false });
}

function updateJoystickVector() {
    const dx = joystick.currentX - joystick.originX;
    const dy = joystick.currentY - joystick.originY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 0) {
        // Normalize vector
        joystick.vector.x = dx / distance;
        joystick.vector.y = dy / distance;
    } else {
        joystick.vector.x = 0;
        joystick.vector.y = 0;
    }
}

function handleKeyInput(code, pressed) {
    switch (code) {
        case 'KeyW':
        case 'ArrowUp':
            keys.up = pressed;
            break;
        case 'KeyS':
        case 'ArrowDown':
            keys.down = pressed;
            break;
        case 'KeyA':
        case 'ArrowLeft':
            keys.left = pressed;
            break;
        case 'KeyD':
        case 'ArrowRight':
            keys.right = pressed;
            break;
    }
}

// ========== Screen Management ==========
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
}

function showTitleScreen() {
    gameState = 'title';
    showScreen('title-screen');
}

function showLevelUpScreen() {
    gameState = 'levelup';
    // Don't hide game screen, just show levelup screen on top
    document.getElementById('levelup-screen').classList.remove('hidden');
    generateLevelUpOptions();
}

function showResultScreen(victory) {
    gameState = 'result';
    showScreen('result-screen');

    // Stop BGM
    stopBGM();

    const title = document.getElementById('result-title');
    title.textContent = victory ? 'クリア！' : 'ゲームオーバー';
    title.className = victory ? 'victory' : 'defeat';

    document.getElementById('result-time').textContent = formatTime(gameTime);
    document.getElementById('result-kills').textContent = killCount;
    document.getElementById('result-score').textContent = score;
}

function generateLevelUpOptions() {
    const container = document.getElementById('levelup-options');
    container.innerHTML = '';

    // Shuffle and pick 3 options
    // If level is multiple of 3, show special abilities if available
    let pool = LEVELUP_OPTIONS;

    // Check if there are special abilities to unlock
    const availableSpecials = SPECIAL_ABILITY_OPTIONS.filter(opt => {
        if (opt.id === 'dash') return !player.abilities.dash.unlocked;
        if (opt.id === 'shinai') return !player.abilities.shinai.unlocked;
        return true;
    });

    if (player.level % 3 === 0 && availableSpecials.length > 0) {
        pool = availableSpecials;
    }

    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const options = shuffled.slice(0, 3);

    options.forEach(opt => {
        const div = document.createElement('div');
        div.className = 'levelup-option';
        div.innerHTML = `<h3>${opt.name}</h3><p>${opt.desc}</p>`;
        div.addEventListener('click', () => selectLevelUpOption(opt));
        container.appendChild(div);
    });
}

function selectLevelUpOption(option) {
    option.apply();
    gameState = 'playing';
    document.getElementById('levelup-screen').classList.add('hidden');
    lastTime = performance.now(); // Reset lastTime to avoid huge dt after level-up
}

function togglePause() {
    if (gameState === 'playing') {
        gameState = 'paused';
        showScreen('pause-screen');
    } else if (gameState === 'paused') {
        gameState = 'playing';
        showScreen('game-screen');
        lastTime = performance.now(); // Reset lastTime to avoid huge dt after pause
    }
}

// ========== Game Control ==========
function startGame() {
    // Reset game state
    gameState = 'playing';
    gameTime = 0;
    score = 0;
    killCount = 0;

    // Reset player
    player.x = canvas.width / 2;
    player.y = canvas.height / 2;
    player.hp = PLAYER_MAX_HP;
    player.maxHp = PLAYER_MAX_HP;
    player.baseSpeed = PLAYER_SPEED;
    player.speed = PLAYER_SPEED;
    player.direction = 0;

    // Reset abilities
    player.abilities = {
        dash: { unlocked: true, cooldown: 0, active: false, timer: 0, cooldown_reduction: 0 },
        shinai: { unlocked: false, timer: 0, count: 1 }
    };

    // Reset Dash UI
    const dashBtn = document.getElementById('dash-btn');
    if (dashBtn) {
        dashBtn.style.display = 'flex'; // Use flex to match original style if needed, or 'block'
        dashBtn.classList.remove('cooldown');
        dashBtn.textContent = 'DASH';
    }
    player.level = 1;
    player.exp = 0;
    player.expToLevel = 100;
    player.damageCooldown = 0;

    // Reset weapon
    weapon.damage = WEAPON_DAMAGE;
    weapon.interval = WEAPON_INTERVAL;
    weapon.radius = WEAPON_RADIUS;
    weapon.angle = WEAPON_ANGLE;
    weapon.pierce = WEAPON_PIERCE;
    weapon.count = 1;
    weapon.cooldown = 0;
    weapon.attackEffects = [];

    // Reset spawn
    spawnTimer = 0;
    spawnInterval = INITIAL_SPAWN_INTERVAL;
    nextStrongSpawnTime = STRONG_ENEMY_INTERVAL;
    nextFastSpawnTime = FAST_ENEMY_INTERVAL;
    nextShooterSpawnTime = SHOOTER_ENEMY_INTERVAL;
    nextGojoSpawnTime = GOJO_SPAWN_TIME;
    yajuSpawnActive = false;

    // Clear enemies and orbs
    enemies = [];
    enemyProjectiles = [];
    playerProjectiles = [];
    expOrbs = [];

    // Reset volume UI
    document.getElementById('bgm-volume').value = musicVolume;
    document.getElementById('sfx-volume').value = sfxVolume;

    // Show game screen
    showScreen('game-screen');

    // Start BGM
    startBGM();

    // Initialize audio context for sound effects
    initAudio();

    // Start game loop
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
}

function startBGM() {
    // Stop existing BGM if any
    stopBGM();

    // Create Audio element with local BGM
    bgmPlayer = new Audio('assets/bgm.mp3');
    bgmPlayer.loop = true;
    bgmPlayer.volume = 0.5;
    bgmPlayer.play().catch(e => console.log('BGM autoplay blocked:', e));
}

function stopBGM() {
    if (bgmPlayer) {
        bgmPlayer.pause();
        bgmPlayer = null;
    }
}

// ========== Game Loop ==========
function gameLoop(currentTime) {
    if (gameState !== 'playing' && gameState !== 'paused' && gameState !== 'levelup') {
        return;
    }

    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    if (gameState === 'playing') {
        update(deltaTime);
    }

    render();

    requestAnimationFrame(gameLoop);
}

// ========== Update Logic ==========
function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    // Pre-load audio
    deathAudio.load();
    attackAudio.load();
}

function loadDeathSound() {
    // No-op, handled by Audio element
}

function playDeathSound() {
    // Use cloneNode to allow overlapping sounds
    const sound = deathAudio.cloneNode(true);
    sound.volume = sfxVolume;
    sound.play().catch(e => console.error('Death sound play failed:', e));
}

function playAttackSound() {
    const sound = attackAudio.cloneNode(true);
    sound.volume = sfxVolume * 0.6;
    sound.play().catch(e => console.error('Attack sound play failed:', e));
}
function update(dt) {
    gameTime += dt;

    // Check win condition
    if (gameTime >= GAME_DURATION) {
        calculateScore();
        showResultScreen(true);
        return;
    }

    // Update player
    updatePlayer(dt);

    // Update weapon
    updateWeapon(dt);


    // Update Auto-Shinai
    updateShinai(dt);

    // Update enemies
    updateEnemies(dt);

    // Update projectiles
    updateProjectiles(dt);

    // Update exp orbs
    updateExpOrbs(dt);

    // Spawn enemies
    updateSpawning(dt);

    // Check collisions
    checkCollisions(dt);

    // Update UI
    updateHUD();

    // Check lose condition
    if (player.hp <= 0) {
        playDeathSound();
        calculateScore();
        showResultScreen(false);
    }
}

function updatePlayer(dt) {
    // Handle movement
    let dx = 0, dy = 0;
    if (keys.up) dy -= 1;
    if (keys.down) dy += 1;
    if (keys.left) dx -= 1;
    if (keys.right) dx += 1;

    // Normalize diagonal movement
    let moveDx = 0;
    let moveDy = 0;

    // Use joystick input if active, otherwise keys
    if (joystick.active) {
        moveDx = joystick.vector.x;
        moveDy = joystick.vector.y;
    } else {
        if (dx !== 0 || dy !== 0) {
            const len = Math.sqrt(dx * dx + dy * dy);
            moveDx = dx / len;
            moveDy = dy / len;
        }
    }

    if (moveDx !== 0 || moveDy !== 0) {
        // Update direction
        player.direction = Math.atan2(moveDy, moveDx);
    }

    // Apply Dash movement override
    if (player.abilities.dash.unlocked && player.abilities.dash.active) {
        // Force movement in current direction during dash
        moveDx = Math.cos(player.direction);
        moveDy = Math.sin(player.direction);
    }

    if (moveDx !== 0 || moveDy !== 0) {
        // Move player in world coordinates
        player.x += moveDx * player.speed * dt;
        player.y += moveDy * player.speed * dt;
    }

    // Update camera to follow player (center player on screen)
    camera.x = player.x - canvas.width / 2;
    camera.y = player.y - canvas.height / 2;

    // Update damage cooldown
    if (player.damageCooldown > 0) {
        player.damageCooldown -= dt;
    }

    if (player.invincibleTimer > 0) {
        player.invincibleTimer -= dt;
    }

    // Update Dash
    if (player.abilities.dash.unlocked) {
        if (player.abilities.dash.cooldown > 0) {
            player.abilities.dash.cooldown -= dt;
            const btn = document.getElementById('dash-btn');
            if (btn) {
                btn.classList.add('cooldown');
                btn.textContent = Math.ceil(player.abilities.dash.cooldown);
            }
        } else {
            const btn = document.getElementById('dash-btn');
            if (btn) {
                btn.classList.remove('cooldown');
                btn.textContent = "DASH";
            }
        }

        if (player.abilities.dash.active) {
            player.abilities.dash.timer -= dt;
            if (player.abilities.dash.timer <= 0) {
                player.abilities.dash.active = false;
                player.speed = player.baseSpeed; // Reset speed to base
            }
        }
    }
}

function performDash() {
    if (!player.abilities.dash.unlocked) return;
    if (player.abilities.dash.cooldown > 0) return;
    if (gameState !== 'playing') return;

    player.abilities.dash.active = true;
    player.abilities.dash.timer = DASH_DURATION;
    const reduction = player.abilities.dash.cooldown_reduction || 0;
    player.abilities.dash.cooldown = DASH_COOLDOWN * (1 - reduction);
    player.speed = player.baseSpeed * DASH_SPEED_MULTIPLIER;
}

function updateShinai(dt) {
    if (!player.abilities.shinai.unlocked) return;

    player.abilities.shinai.timer -= dt;
    if (player.abilities.shinai.timer <= 0) {
        // Spawn Shinai
        const count = player.abilities.shinai.count;
        const baseAngle = player.direction;
        const angleStep = count > 1 ? 0.2 : 0; // +/- 0.1 radians if count > 1

        for (let i = 0; i < count; i++) {
            const angle = baseAngle + (i - (count - 1) / 2) * angleStep;
            playerProjectiles.push({
                x: player.x,
                y: player.y,
                vx: Math.cos(angle) * SHINAI_SPEED,
                vy: Math.sin(angle) * SHINAI_SPEED,
                size: SHINAI_SIZE,
                damage: SHINAI_DAMAGE,
                angle: angle,
                life: 1.0,
                enemiesHit: new Set() // Track hit enemies for piercing
            });
        }
        player.abilities.shinai.timer = SHINAI_INTERVAL;

        // Play sound if available
        playAttackSound();
    }
}

function updateProjectiles(dt) {
    // Enemy Projectiles
    enemyProjectiles.forEach(proj => {
        proj.x += Math.cos(proj.angle) * PROJECTILE_SPEED_RATIO * PLAYER_SPEED * dt;
        proj.y += Math.sin(proj.angle) * PROJECTILE_SPEED_RATIO * PLAYER_SPEED * dt;
    });

    // Remove off-screen enemy projectiles or projectiles older than 5 seconds
    enemyProjectiles = enemyProjectiles.filter(proj => {
        const lifeTime = gameTime - proj.createdAt;
        const isOnScreen = proj.x > camera.x - 100 && proj.x < camera.x + canvas.width + 100 &&
            proj.y > camera.y - 100 && proj.y < camera.y + canvas.height + 100;
        return isOnScreen && lifeTime < 5.0;
    });

    // Player Projectiles
    playerProjectiles.forEach(proj => {
        proj.x += proj.vx * dt;
        proj.y += proj.vy * dt;
        proj.life -= dt;
    });

    playerProjectiles = playerProjectiles.filter(proj => proj.life > 0);
}

function checkCollisions(dt) {
    // Skip if invincible
    if (player.invincibleTimer > 0) return;

    // Player-Enemy collisions
    if (player.damageCooldown <= 0) {
        enemies.forEach(enemy => {
            const dx = player.x - enemy.x;
            const dy = player.y - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < PLAYER_HITBOX_RADIUS + ENEMY_HITBOX_RADIUS) {
                player.hp -= enemy.damage;
                player.damageCooldown = ENEMY_DAMAGE_COOLDOWN;
            }
        });
    }

    // Player-Projectile collisions (Enemy projectiles hitting player)
    if (player.damageCooldown <= 0) {
        enemyProjectiles.forEach(proj => {
            const dx = player.x - proj.x;
            const dy = player.y - proj.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < PLAYER_HITBOX_RADIUS + PROJECTILE_SIZE / 2) {
                // Calculate damage based on projectile type
                let damage = PROJECTILE_DAMAGE;
                if (proj.type === 'yaju') {
                    damage = YAJU_PROJECTILE_DAMAGE;
                } else if (proj.type === 'gojo') {
                    damage = MURA_PROJECTILE_DAMAGE;
                }
                player.hp -= damage;
                player.damageCooldown = ENEMY_DAMAGE_COOLDOWN;
            }
        });

        enemyProjectiles = enemyProjectiles.filter(proj => {
            const dx = player.x - proj.x;
            const dy = player.y - proj.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            return distance >= PLAYER_HITBOX_RADIUS + PROJECTILE_SIZE / 2;
        });
    }

    // Player Projectiles vs Enemies
    playerProjectiles.forEach(proj => {
        enemies.forEach(enemy => {
            const dx = proj.x - enemy.x;
            const dy = proj.y - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < proj.size / 2 + ENEMY_HITBOX_RADIUS) {
                enemy.hp -= proj.damage;
                enemy.hitFlash = 0.2;
                proj.life = 0; // Destroy projectile on hit
            }
        });
    });
}

function updateWeapon(dt) {
    // Special Attack Logic
    weapon.specialTimer -= dt;
    if (weapon.specialTimer <= 0) {
        performSpecialAttack();
        weapon.specialTimer = SPECIAL_ATTACK_INTERVAL;
    }

    // Update attack cooldown
    weapon.cooldown -= dt;

    if (weapon.cooldown <= 0) {
        performAttack();
        weapon.cooldown = weapon.interval;
    }

    // Update player projectiles (Shinai)
    enemyProjectiles = enemyProjectiles.filter(proj => {
        if (!proj.isPlayerProjectile) return true;

        proj.x += proj.vx * dt;
        proj.y += proj.vy * dt;
        proj.life -= dt;

        // Check collision with enemies (simplified: iterate all enemies)
        // This is O(N*M), be careful if many projectiles.
        enemies.forEach(enemy => {
            const dx = enemy.x - proj.x;
            const dy = enemy.y - proj.y;
            if (Math.sqrt(dx * dx + dy * dy) < (enemy.size / 2 + proj.size / 2)) {
                enemy.hp -= proj.damage;
                enemy.hitFlash = 0.1;
                proj.life = 0; // Destroy projectile on hit
            }
        });

        return proj.life > 0;
    });

    // Update attack effects
    weapon.attackEffects = weapon.attackEffects.filter(effect => {
        effect.time -= dt;
        return effect.time > 0;
    });
}

function performAttack() {
    // Play attack sound
    playAttackSound();

    // Create attack effect for visual
    weapon.attackEffects.push({
        x: player.x,
        y: player.y,
        direction: player.direction,
        radius: weapon.radius,
        angle: weapon.angle,
        time: 0.2
    });

    // Find enemies in attack range
    let hitCount = 0;
    enemies.forEach(enemy => {
        if (hitCount >= weapon.pierce * weapon.count) return;

        // Check if enemy is in attack range
        const dx = enemy.x - player.x;
        const dy = enemy.y - player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= weapon.radius) {
            // Check angle
            const enemyAngle = Math.atan2(dy, dx);
            let angleDiff = enemyAngle - player.direction;

            // Normalize angle difference
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

            if (Math.abs(angleDiff) <= weapon.angle / 2) {
                // Hit enemy
                enemy.hp -= weapon.damage;
                hitCount++;

                // Create hit effect
                enemy.hitFlash = 0.1;
            }
        }
    });
}

function updateEnemies(dt) {
    enemies.forEach(enemy => {
        // Move towards player
        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
            enemy.x += (dx / distance) * enemy.speed * dt;
            enemy.y += (dy / distance) * enemy.speed * dt;
        }

        // Update hit flash
        if (enemy.hitFlash > 0) {
            enemy.hitFlash -= dt;
        }

        // Shooter and YAJU behavior
        if (enemy.type === 'shooter' || enemy.type === 'yaju' || enemy.type === 'gojo') {
            enemy.shootTimer -= dt;
            if (enemy.shootTimer <= 0) {
                // Shoot projectile
                const dx = player.x - enemy.x;
                const dy = player.y - enemy.y;
                const angle = Math.atan2(dy, dx);

                enemyProjectiles.push({
                    x: enemy.x,
                    y: enemy.y,
                    vx: Math.cos(angle) * PLAYER_SPEED * PROJECTILE_SPEED_RATIO,
                    vy: Math.sin(angle) * PLAYER_SPEED * PROJECTILE_SPEED_RATIO,
                    angle: angle,
                    createdAt: gameTime,
                    type: enemy.type // Store shooter type for damage calculation
                });

                enemy.shootTimer = SHOOT_INTERVAL;
            }
        }
    });

    // Remove dead enemies
    enemies = enemies.filter(enemy => {
        if (enemy.hp <= 0) {
            // Spawn exp orb
            const isStrong = enemy.type === 'strong';
            const baseExp = EXP_ORB_VALUE * (isStrong ? 4 : 1);
            const xpMultiplier = Math.pow(2, Math.floor(player.level / 5));
            expOrbs.push({
                x: enemy.x,
                y: enemy.y,
                value: baseExp * xpMultiplier,
                offscreenTimer: 0
            });

            killCount++;
            playDeathSound();
            return false;
        }
        return true;
    });
}

function updateProjectiles(dt) {
    // Enemy Projectiles
    enemyProjectiles.forEach(proj => {
        proj.x += proj.vx * dt;
        proj.y += proj.vy * dt;
        proj.angle += 5 * dt; // Rotate visual
    });

    // Remove off-screen enemy projectiles
    enemyProjectiles = enemyProjectiles.filter(proj =>
        proj.x > camera.x - 100 && proj.x < camera.x + canvas.width + 100 &&
        proj.y > camera.y - 100 && proj.y < camera.y + canvas.height + 100
    );

    // Player Projectiles (Shinai)
    playerProjectiles.forEach(proj => {
        proj.x += proj.vx * dt;
        proj.y += proj.vy * dt;
        proj.life -= dt;
        proj.angle += 10 * dt; // Faster rotation for Shinai
    });

    playerProjectiles = playerProjectiles.filter(proj => proj.life > 0);
}


function updateExpOrbs(dt) {
    expOrbs.forEach(orb => {
        // Move towards player if close
        const dx = player.x - orb.x;
        const dy = player.y - orb.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 100) {
            const speed = 300 * (1 - distance / 100);
            orb.x += (dx / distance) * speed * dt;
            orb.y += (dy / distance) * speed * dt;
        }

        // Track time spent offscreen
        const isOffscreen = orb.x < camera.x - 100 || orb.x > camera.x + canvas.width + 100 ||
            orb.y < camera.y - 100 || orb.y > camera.y + canvas.height + 100;

        if (isOffscreen) {
            orb.offscreenTimer += dt;
        } else {
            orb.offscreenTimer = 0;
        }
    });

    // Remove orbs that have been offscreen for more than 3 seconds
    expOrbs = expOrbs.filter(orb => orb.offscreenTimer < 3.0);
}

function updateSpawning(dt) {
    spawnTimer -= dt;

    // Check if YAJU spawn should activate (after 6 minutes)
    if (!yajuSpawnActive && gameTime >= YAJU_SPAWN_TIME) {
        yajuSpawnActive = true;
    }

    if (spawnTimer <= 0) {
        // After 6 minutes, spawn YAJU enemies instead of normal/strong
        if (yajuSpawnActive) {
            spawnEnemy('yaju');
        } else if (gameTime >= 180) {
            // After 3 minutes (180 seconds), regular spawns become strong enemies
            spawnEnemy('strong');
        } else {
            spawnEnemy();
        }
        spawnTimer = spawnInterval;

        // Decrease spawn interval over time
        spawnInterval = Math.max(MIN_SPAWN_INTERVAL, spawnInterval - SPAWN_INTERVAL_DECREASE);
    }

    // Check for strong enemy spawn
    if (gameTime >= nextStrongSpawnTime) {
        for (let i = 0; i < 6; i++) {
            spawnEnemy('strong');
        }
        nextStrongSpawnTime += STRONG_ENEMY_INTERVAL;
    }

    // Check for fast enemy spawn
    if (gameTime >= nextFastSpawnTime) {
        for (let i = 0; i < 5; i++) {
            spawnEnemy('fast');
        }
        nextFastSpawnTime += FAST_ENEMY_INTERVAL;
    }

    // Check for shooter enemy spawn
    if (gameTime >= nextShooterSpawnTime) {
        for (let i = 0; i < 3; i++) {
            spawnEnemy('shooter');
        }
        nextShooterSpawnTime += SHOOTER_ENEMY_INTERVAL;
    }

    // Check for GOJO enemy spawn (after 4 minutes, every 20 seconds)
    if (gameTime >= nextGojoSpawnTime) {
        for (let i = 0; i < 6; i++) {
            spawnEnemy('gojo');
        }
        nextGojoSpawnTime += GOJO_ENEMY_INTERVAL;
    }
}

function spawnEnemy(type = 'normal') {
    // Spawn from random edge of the visible area (camera view)
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    const spawnMargin = 100; // Spawn slightly outside visible area

    switch (edge) {
        case 0: // Top
            x = camera.x + Math.random() * canvas.width;
            y = camera.y - spawnMargin;
            break;
        case 1: // Right
            x = camera.x + canvas.width + spawnMargin;
            y = camera.y + Math.random() * canvas.height;
            break;
        case 2: // Bottom
            x = camera.x + Math.random() * canvas.width;
            y = camera.y + canvas.height + spawnMargin;
            break;
        case 3: // Left
            x = camera.x - spawnMargin;
            y = camera.y + Math.random() * canvas.height;
            break;
    }

    const isStrong = type === 'strong';
    const isFast = type === 'fast';
    const isShooter = type === 'shooter';
    const isYaju = type === 'yaju';
    const isGojo = type === 'gojo';

    enemies.push({
        x: x,
        y: y,
        hp: isGojo ? GOJO_ENEMY_HP : isYaju ? YAJU_ENEMY_HP : isStrong ? STRONG_ENEMY_HP : isFast ? FAST_ENEMY_HP : isShooter ? SHOOTER_ENEMY_HP : ENEMY_HP,
        maxHp: isGojo ? GOJO_ENEMY_HP : isYaju ? YAJU_ENEMY_HP : isStrong ? STRONG_ENEMY_HP : isFast ? FAST_ENEMY_HP : isShooter ? SHOOTER_ENEMY_HP : ENEMY_HP,
        damage: isGojo ? GOJO_ENEMY_CONTACT_DAMAGE : isYaju ? YAJU_ENEMY_CONTACT_DAMAGE : isStrong ? STRONG_ENEMY_DAMAGE : isFast ? FAST_ENEMY_DAMAGE : isShooter ? SHOOTER_ENEMY_CONTACT_DAMAGE : ENEMY_DAMAGE,
        speed: PLAYER_SPEED * (isGojo ? GOJO_ENEMY_SPEED_RATIO : isYaju ? YAJU_ENEMY_SPEED_RATIO : isStrong ? STRONG_ENEMY_SPEED_RATIO : isFast ? FAST_ENEMY_SPEED_RATIO : isShooter ? SHOOTER_ENEMY_SPEED_RATIO : ENEMY_SPEED_RATIO),
        size: isGojo ? GOJO_ENEMY_SIZE : isYaju ? YAJU_ENEMY_SIZE : isStrong ? STRONG_ENEMY_SIZE : isShooter ? SHOOTER_ENEMY_SIZE : ENEMY_SIZE,
        img: isGojo ? gojoEnemyImage : isYaju ? yajuEnemyImage : isStrong ? strongEnemyImage : isFast ? fastEnemyImage : isShooter ? shooterEnemyImage : enemyImage,
        type: type,
        shootTimer: (isShooter || isYaju || isGojo) ? Math.random() * SHOOT_INTERVAL : 0,
        hitFlash: 0
    });
}

function checkCollisions(dt) {
    // Skip if invincible
    if (player.invincibleTimer > 0) return;

    // Player-Enemy collisions
    if (player.damageCooldown <= 0) {
        enemies.forEach(enemy => {
            const dx = player.x - enemy.x;
            const dy = player.y - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < PLAYER_HITBOX_RADIUS + ENEMY_HITBOX_RADIUS) {
                player.hp -= enemy.damage;
                player.damageCooldown = ENEMY_DAMAGE_COOLDOWN;
            }
        });
    }

    // Player-Projectile collisions
    if (player.damageCooldown <= 0) {
        enemyProjectiles.forEach(proj => {
            const dx = player.x - proj.x;
            const dy = player.y - proj.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < PLAYER_HITBOX_RADIUS + PROJECTILE_SIZE / 2) {
                player.hp -= PROJECTILE_DAMAGE;
                player.damageCooldown = ENEMY_DAMAGE_COOLDOWN;
            }
        });
    }

    // Player Projectiles vs Enemies
    playerProjectiles.forEach(proj => {
        enemies.forEach(enemy => {
            // Already hit this enemy?
            if (proj.enemiesHit.has(enemy)) return;

            const dx = proj.x - enemy.x;
            const dy = proj.y - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < proj.size / 2 + ENEMY_HITBOX_RADIUS) {
                enemy.hp -= proj.damage;
                enemy.hitFlash = 0.2;
                proj.enemiesHit.add(enemy); // Mark as hit

                // If we reach pierce limit (not used yet but good for future), destroy
                if (proj.enemiesHit.size >= SHINAI_PIERCE) {
                    proj.life = 0;
                }
            }
        });
    });

    // Clean up dead projectiles immediately
    playerProjectiles = playerProjectiles.filter(proj => proj.life > 0);

    // Player-ExpOrb collisions
    expOrbs = expOrbs.filter(orb => {
        const dx = player.x - orb.x;
        const dy = player.y - orb.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < EXP_PICKUP_RADIUS) {
            player.exp += orb.value;
            // Heal 5 HP on pickup
            player.hp = Math.min(player.maxHp, player.hp + 5);
            checkLevelUp();
            return false;
        }
        return true;
    });
}

function checkLevelUp() {
    if (player.exp >= player.expToLevel) {
        player.exp -= player.expToLevel;
        player.level++;
        // Level-up bonus: +2 Max HP
        player.maxHp += 2;
        player.hp += 2;
        player.expToLevel = Math.floor(player.expToLevel * 1.5);
        showLevelUpScreen();
    }
}

function calculateScore() {
    score = Math.floor(gameTime) + killCount * 10;
}



function updateHUD() {
    // HP bar
    const hpPercent = (player.hp / player.maxHp) * 100;
    const hpBar = document.getElementById('hp-bar');
    hpBar.style.width = `${hpPercent}%`;
    hpBar.className = hpPercent <= 25 ? 'danger' : hpPercent <= 50 ? 'warning' : '';
    document.getElementById('hp-text').textContent = `HP: ${Math.ceil(player.hp)}/${player.maxHp}`;

    // Timer
    const remainingTime = GAME_DURATION - gameTime;
    document.getElementById('timer').textContent = `TIME: ${formatTime(remainingTime)}`;

    // Score
    document.getElementById('score').textContent = `SCORE: ${Math.floor(gameTime) + killCount * 10}`;

    // Level
    document.getElementById('level').textContent = `LV: ${player.level}`;

    // Exp bar
    const expPercent = (player.exp / player.expToLevel) * 100;
    document.getElementById('exp-bar').style.width = `${expPercent}%`;
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// ========== Render Logic ==========
function render() {
    // Clear canvas
    ctx.fillStyle = '#0a0a12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw background effects
    drawBackground();

    // Draw exp orbs
    drawExpOrbs();

    // Draw enemies
    drawEnemies();

    // Draw projectiles
    drawProjectiles();

    // Draw attack effects
    drawAttackEffects();

    // Draw player
    drawPlayer();
}

function drawBackground() {
    // Draw tiled background
    if (backgroundImage.complete && backgroundImage.naturalWidth > 0) {
        // Calculate which tiles are visible
        const startTileX = Math.floor(camera.x / bgTileWidth);
        const startTileY = Math.floor(camera.y / bgTileHeight);
        const endTileX = Math.ceil((camera.x + canvas.width) / bgTileWidth);
        const endTileY = Math.ceil((camera.y + canvas.height) / bgTileHeight);

        // Draw visible tiles
        for (let ty = startTileY; ty <= endTileY; ty++) {
            for (let tx = startTileX; tx <= endTileX; tx++) {
                const screenX = tx * bgTileWidth - camera.x;
                const screenY = ty * bgTileHeight - camera.y;
                ctx.drawImage(backgroundImage, screenX, screenY, bgTileWidth, bgTileHeight);
            }
        }

        // Dark overlay for better visibility
        ctx.fillStyle = 'rgba(10, 10, 18, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Ambient glow around player (now at screen center)
    const playerScreenX = player.x - camera.x;
    const playerScreenY = player.y - camera.y;
    const gradient = ctx.createRadialGradient(
        playerScreenX, playerScreenY, 0,
        playerScreenX, playerScreenY, 200
    );
    gradient.addColorStop(0, 'rgba(139, 92, 246, 0.15)');
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawPlayer() {
    // Convert world position to screen position
    const screenX = player.x - camera.x;
    const screenY = player.y - camera.y;

    ctx.save();
    ctx.translate(screenX, screenY);

    // Damage flash effect
    if (player.damageCooldown > 0 && Math.floor(player.damageCooldown * 10) % 2 === 0) {
        ctx.globalAlpha = 0.5;
    }

    // Invincibility blink effect
    if (player.invincibleTimer > 0 && Math.floor(player.invincibleTimer * 20) % 2 === 0) {
        ctx.globalAlpha = 0.2;
    }

    // Draw player image
    ctx.drawImage(
        playerImage,
        -PLAYER_SIZE / 2,
        -PLAYER_SIZE / 2,
        PLAYER_SIZE,
        PLAYER_SIZE
    );

    ctx.restore();
}

function drawEnemies() {
    enemies.forEach(enemy => {
        // Convert world position to screen position
        const screenX = enemy.x - camera.x;
        const screenY = enemy.y - camera.y;

        // Skip drawing if off-screen
        const size = enemy.size || ENEMY_SIZE;
        if (screenX < -size || screenX > canvas.width + size ||
            screenY < -size || screenY > canvas.height + size) {
            return;
        }

        ctx.save();
        ctx.translate(screenX, screenY);

        // Hit flash effect
        if (enemy.hitFlash > 0) {
            ctx.filter = 'brightness(2)';
        }

        // Draw enemy image
        ctx.drawImage(
            enemy.img || enemyImage,
            -size / 2,
            -size / 2,
            size,
            size
        );

        ctx.restore();

        // Draw HP bar
        const hpPercent = enemy.hp / enemy.maxHp;
        const barWidth = size * 0.8;
        const barHeight = 4;
        const barX = screenX - barWidth / 2;
        const barY = screenY - size / 2 - 8;

        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        ctx.fillStyle = hpPercent > 0.5 ? '#22c55e' : hpPercent > 0.25 ? '#eab308' : '#ef4444';
        ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);
    });
}

function drawProjectiles() {
    // Draw player projectiles
    playerProjectiles.forEach(proj => {
        const screenX = proj.x - camera.x;
        const screenY = proj.y - camera.y;

        // Skip if offscreen
        if (screenX < -50 || screenX > canvas.width + 50 || screenY < -50 || screenY > canvas.height + 50) return;

        ctx.save();
        ctx.translate(screenX, screenY);
        ctx.rotate(proj.angle);

        // Draw Shinai Image
        if (sinaiImage.complete && sinaiImage.naturalWidth > 0) {
            ctx.drawImage(sinaiImage, -proj.size / 2, -proj.size / 2, proj.size, proj.size);
        } else {
            // Fallback to rectangle
            ctx.fillStyle = '#a3c2c2'; // Bamboo-ish color
            ctx.fillRect(-proj.size / 2, -proj.size / 4, proj.size, proj.size / 2);
        }

        ctx.restore();
    });

    enemyProjectiles.forEach(proj => {
        // Convert world position to screen position
        const screenX = proj.x - camera.x;
        const screenY = proj.y - camera.y;

        // Skip drawing if off-screen (approximate)
        if (screenX < -50 || screenX > canvas.width + 50 || screenY < -50 || screenY > canvas.height + 50) return;

        ctx.save();
        ctx.translate(screenX, screenY);
        ctx.rotate(proj.angle);

        // Determine projectile image and size based on enemy type
        let projImage = projectileImage;
        let projSize = PROJECTILE_SIZE;

        if (proj.type === 'gojo') {
            projImage = muraProjectileImage;
            projSize = MURA_PROJECTILE_SIZE;
        }

        // Draw projectile image
        ctx.drawImage(
            projImage,
            -projSize / 2,
            -projSize / 2,
            projSize,
            projSize
        );

        ctx.restore();
    });
}



function performSpecialAttack() {
    // 2x radius, 2x damage
    const specialRadius = weapon.radius * 2;
    const specialDamage = weapon.damage * 2;

    // Visual effect
    // Visual effect
    weapon.attackEffects.push({
        x: player.x,
        y: player.y,
        radius: specialRadius, // Use calculated special radius
        angle: Math.PI * 2,    // Full circle
        direction: 0,
        time: 0.5,             // Longer duration
        isSpecial: true,
        innerColor: '128, 0, 128', // Purple
        outerColor: '255, 255, 0'  // Yellow
    });

    // Hit enemies
    enemies.forEach(enemy => {
        const dx = enemy.x - player.x;
        const dy = enemy.y - player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= specialRadius) {
            enemy.hp -= specialDamage;
            enemy.hitFlash = 0.2;
        }
    });
}

function drawAttackEffects() {
    weapon.attackEffects.forEach(effect => {
        // Convert world position to screen position
        const screenX = effect.x - camera.x;
        const screenY = effect.y - camera.y;

        ctx.save();
        ctx.translate(screenX, screenY);

        // Normal attack draw logic
        ctx.rotate(effect.direction);

        // Draw arc
        const alpha = effect.time / 0.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, effect.radius, -effect.angle / 2, effect.angle / 2);
        ctx.closePath();

        // Gradient fill
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, effect.radius);
        if (effect.isSpecial) {
            gradient.addColorStop(0, `rgba(${effect.innerColor}, ${0.6 * alpha})`);
            gradient.addColorStop(0.7, `rgba(${effect.innerColor}, ${0.4 * alpha})`);
            gradient.addColorStop(1, `rgba(${effect.innerColor}, 0)`);
        } else {
            gradient.addColorStop(0, `rgba(245, 158, 11, ${0.6 * alpha})`);
            gradient.addColorStop(0.7, `rgba(220, 38, 38, ${0.4 * alpha})`);
            gradient.addColorStop(1, `rgba(220, 38, 38, 0)`);
        }
        ctx.fillStyle = gradient;
        ctx.fill();

        // Edge glow
        if (effect.isSpecial) {
            ctx.strokeStyle = `rgba(${effect.outerColor}, ${0.8 * alpha})`;
        } else {
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.8 * alpha})`;
        }
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    });

    // Filter out finished effects
    weapon.attackEffects = weapon.attackEffects.filter(e => !e.finished); // Simplified filter
}

function drawExpOrbs() {
    expOrbs.forEach(orb => {
        // Convert world position to screen position
        const screenX = orb.x - camera.x;
        const screenY = orb.y - camera.y;

        // Skip drawing if off-screen
        if (screenX < -EXP_ORB_SIZE * 2 || screenX > canvas.width + EXP_ORB_SIZE * 2 ||
            screenY < -EXP_ORB_SIZE * 2 || screenY > canvas.height + EXP_ORB_SIZE * 2) {
            return;
        }

        // Glow effect
        const gradient = ctx.createRadialGradient(
            screenX, screenY, 0,
            screenX, screenY, EXP_ORB_SIZE * 2
        );
        gradient.addColorStop(0, 'rgba(59, 130, 246, 0.8)');
        gradient.addColorStop(0.5, 'rgba(59, 130, 246, 0.3)');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fillRect(
            screenX - EXP_ORB_SIZE * 2,
            screenY - EXP_ORB_SIZE * 2,
            EXP_ORB_SIZE * 4,
            EXP_ORB_SIZE * 4
        );

        // Core
        ctx.beginPath();
        ctx.arc(screenX, screenY, EXP_ORB_SIZE / 2, 0, Math.PI * 2);
        ctx.fillStyle = '#60a5fa';
        ctx.fill();
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.stroke();
    });
}

// ========== Start ==========
window.addEventListener('load', init);
