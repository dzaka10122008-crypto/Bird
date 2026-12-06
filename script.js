const canvas =
    document.getElementById("canvas");

const ctx =
    canvas.getContext("2d");


/* =========================
   ELEMENT
========================= */

const scoreEl =
    document.getElementById("score");

const bestEl =
    document.getElementById("best");

const finalScoreEl =
    document.getElementById("final-score");

const finalBestEl =
    document.getElementById("final-best");

const startScreen =
    document.getElementById("start-screen");

const gameOverScreen =
    document.getElementById("game-over");

const pauseScreen =
    document.getElementById("pause-screen");

const rewardPopup =
    document.getElementById("reward-popup");

const rewardIcon =
    document.getElementById("reward-icon");

const rewardName =
    document.getElementById("reward-name");

const rewardScore =
    document.getElementById("reward-score");


/* =========================
   CANVAS
========================= */

let W = 0;
let H = 0;

let dpr = 1;

let lastTime = 0;


/* =========================
   GAME
========================= */

let gameState =
    "menu";

let score = 0;

let best =
    Number(
        localStorage.getItem(
            "fluffyBirdBest"
        ) || 0
    );

let speed = 190;

let pipeTimer = 0;

let shake = 0;


/* =========================
   WORLD
========================= */

const world = {

    gravity: 1400,

    flap: -440,

    groundHeight: 82,

    pipeWidth: 70,

    pipeGap: 155,

    pipeDistance: 245
};


/* =========================
   BIRD
========================= */

const bird = {

    x: 0,

    y: 0,

    vy: 0,

    width: 34,

    height: 28,

    rotation: 0,

    wing: 0
};


let pipes = [];

let particles = [];

let clouds = [];


/* =========================
   REWARDS
========================= */

const rewards = [

    {
        score: 5,
        name: "PEMULA",
        icon: "★"
    },

    {
        score: 10,
        name: "PENERBANG",
        icon: "★"
    },

    {
        score: 20,
        name: "JAGO TERBANG",
        icon: "★"
    },

    {
        score: 30,
        name: "MASTER BIRD",
        icon: "♦"
    },

    {
        score: 50,
        name: "LEGENDARY BIRD",
        icon: "♛"
    },

    {
        score: 100,
        name: "FLUFFY LEGEND",
        icon: "★"
    }

];


let unlockedRewards =
    JSON.parse(
        localStorage.getItem(
            "fluffyBirdRewards"
        ) || "[]"
    );


/* =========================
   RESIZE
========================= */

function resize() {

    const rect =
        canvas.getBoundingClientRect();

    dpr =
        Math.min(
            window.devicePixelRatio || 1,
            2
        );

    W = rect.width;

    H = rect.height;

    canvas.width =
        W * dpr;

    canvas.height =
        H * dpr;

    ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
    );


    if (!bird.x) {

        bird.x =
            W * .27;

        bird.y =
            H * .45;
    }


    createClouds();
}


window.addEventListener(
    "resize",
    resize
);


/* =========================
   CLOUDS
========================= */

function createClouds() {

    clouds = [];

    for (
        let i = 0;
        i < 6;
        i++
    ) {

        clouds.push({

            x:
                Math.random() * W,

            y:
                60 +
                Math.random() *
                H * .35,

            size:
                0.7 +
                Math.random() * .5,

            speed:
                10 +
                Math.random() * 10
        });
    }
}


/* =========================
   START
========================= */

function startGame() {

    score = 0;

    speed = 190;

    pipeTimer = 0;

    shake = 0;

    pipes = [];

    particles = [];

    bird.x =
        W * .27;

    bird.y =
        H * .45;

    bird.vy = 0;

    bird.rotation = 0;

    bird.wing = 0;

    scoreEl.textContent =
        "0";


    startScreen.classList.add(
        "hidden"
    );

    gameOverScreen.classList.add(
        "hidden"
    );

    pauseScreen.classList.add(
        "hidden"
    );

    gameState =
        "playing";

    flap();
}


/* =========================
   FLAP
========================= */

function flap() {

    if (
        gameState !==
        "playing"
    ) {
        return;
    }


    bird.vy =
        world.flap;

    bird.wing = 1;


    createParticles(
        bird.x - 12,
        bird.y + 8,
        3,
        "#ffffff"
    );
}


/* =========================
   CREATE PIPE
========================= */

function createPipe() {

    const margin = 70;

    const max =
        H -
        world.groundHeight -
        world.pipeGap -
        margin;

    const top =
        margin +
        Math.random() *
        Math.max(
            20,
            max - margin
        );


    pipes.push({

        x:
            W + 20,

        top:

            top,

        gap:
            world.pipeGap,

        passed:
            false
    });
}


/* =========================
   UPDATE
========================= */

function update(dt) {

    /* CLOUD MOVEMENT */

    for (
        const cloud of clouds
    ) {

        cloud.x -=
            cloud.speed * dt;

        if (
            cloud.x <
            -150
        ) {

            cloud.x =
                W + 100;
        }
    }


    if (
        gameState !==
        "playing"
    ) {

        return;
    }


    /* DIFFICULTY */

    speed =
        Math.min(
            300,
            190 +
            score * 3
        );


    world.pipeGap =
        Math.max(
            120,
            155 -
            score * 1.1
        );


    /* BIRD */

    bird.vy +=
        world.gravity * dt;

    bird.y +=
        bird.vy * dt;


    bird.rotation =
        Math.max(
            -0.5,
            Math.min(
                1.3,
                bird.vy / 600
            )
        );


    bird.wing +=
        dt * 12;


    /* PIPES */

    pipeTimer += dt;


    if (
        pipeTimer >
        world.pipeDistance /
        speed
    ) {

        pipeTimer = 0;

        createPipe();
    }


    for (
        const pipe of pipes
    ) {

        pipe.x -=
            speed * dt;


        /* SCORE */

        if (
            !pipe.passed &&

            pipe.x +
            world.pipeWidth <
            bird.x
        ) {

            pipe.passed =
                true;

            score++;


            scoreEl.textContent =
                score;


            /* BEST */

            if (
                score >
                best
            ) {

                best =
                    score;

                bestEl.textContent =
                    best;

                localStorage.setItem(
                    "fluffyBirdBest",
                    best
                );
            }


            /* REWARD */

            checkReward();
        }
    }


    pipes =
        pipes.filter(
            pipe =>
                pipe.x >
                -100
        );


    /* COLLISION GROUND */

    if (
        bird.y +
        bird.height / 2 >=
        H -
        world.groundHeight
    ) {

        endGame();
    }


    /* COLLISION CEILING */

    if (
        bird.y -
        bird.height / 2 <=
        0
    ) {

        endGame();
    }


    /* PIPE COLLISION */

    for (
        const pipe of pipes
    ) {

        const birdLeft =
            bird.x -
            bird.width / 2;

        const birdRight =
            bird.x +
            bird.width / 2;

        const birdTop =
            bird.y -
            bird.height / 2;

        const birdBottom =
            bird.y +
            bird.height / 2;


        const pipeLeft =
            pipe.x;

        const pipeRight =
            pipe.x +
            world.pipeWidth;


        const hitPipe =
            birdRight >
            pipeLeft &&

            birdLeft <
            pipeRight;


        const hitTop =
            birdTop <
            pipe.top;


        const hitBottom =
            birdBottom >
            pipe.top +
            pipe.gap;


        if (
            hitPipe &&
            (hitTop ||
             hitBottom)
        ) {

            endGame();

            break;
        }
    }


    updateParticles(dt);
}


/* =========================
   GAME OVER
========================= */

function endGame() {

    if (
        gameState !==
        "playing"
    ) {
        return;
    }


    gameState =
        "over";


    finalScoreEl.textContent =
        score;

    finalBestEl.textContent =
        best;


    gameOverScreen.classList.remove(
        "hidden"
    );


    shake = 10;


    createParticles(
        bird.x,
        bird.y,
        20,
        "#ffe34d"
    );
}


/* =========================
   PAUSE
========================= */

function togglePause() {

    if (
        gameState ===
        "playing"
    ) {

        gameState =
            "paused";

        pauseScreen.classList.remove(
            "hidden"
        );

    }

    else if (
        gameState ===
        "paused"
    ) {

        gameState =
            "playing";

        pauseScreen.classList.add(
            "hidden"
        );
    }
}


/* =========================
   REWARD CHECK
========================= */

function checkReward() {

    const reward =
        rewards.find(
            r =>
                r.score ===
                score
        );


    if (!reward) {
        return;
    }


    if (
        unlockedRewards.includes(
            reward.score
        )
    ) {

        return;
    }


    unlockedRewards.push(
        reward.score
    );


    localStorage.setItem(
        "fluffyBirdRewards",
        JSON.stringify(
            unlockedRewards
        )
    );


    showReward(
        reward
    );
}


/* =========================
   SHOW REWARD
========================= */

function showReward(
    reward
) {

    rewardIcon.textContent =
        reward.icon;

    rewardName.textContent =
        reward.name;

    rewardScore.textContent =
        "Skor " +
        reward.score +
        " tercapai!";


    rewardPopup.classList.remove(
        "hidden"
    );


    setTimeout(() => {

        rewardPopup.classList.add(
            "show"
        );

    }, 20);


    createParticles(
        W / 2,
        H / 2,
        30,
        "#ffe044"
    );


    setTimeout(() => {

        rewardPopup.classList.remove(
            "show"
        );

        setTimeout(() => {

            rewardPopup.classList.add(
                "hidden"
            );

        }, 250);

    }, 2200);
}


/* =========================
   PARTICLES
========================= */

function createParticles(
    x,
    y,
    amount,
    color
) {

    for (
        let i = 0;
        i < amount;
        i++
    ) {

        const angle =
            Math.random() *
            Math.PI *
            2;

        const velocity =
            30 +
            Math.random() *
            100;


        particles.push({

            x,

            y,

            vx:
                Math.cos(angle) *
                velocity,

            vy:
                Math.sin(angle) *
                velocity,

            life:
                .4 +
                Math.random() *
                .5,

            color,

            size:
                2 +
                Math.random() * 3
        });
    }
}


function updateParticles(dt) {

    for (
        const particle of particles
    ) {

        particle.life -=
            dt;

        particle.x +=
            particle.vx * dt;

        particle.y +=
            particle.vy * dt;

        particle.vy +=
            300 * dt;
    }


    particles =
        particles.filter(
            p =>
                p.life > 0
        );
}


/* =========================
   DRAW
========================= */

function draw() {

    ctx.save();


    /* SHAKE */

    if (
        shake > 0
    ) {

        const x =
            (Math.random() -
                .5) *
            shake;

        const y =
            (Math.random() -
                .5) *
            shake;

        ctx.translate(
            x,
            y
        );

        shake *= .9;
    }


    drawSky();

    drawClouds();

    drawPipes();

    drawGround();

    drawParticles();

    drawBird();


    ctx.restore();
}


/* =========================
   SKY
========================= */

function drawSky() {

    ctx.fillStyle =
        "#70c5ce";

    ctx.fillRect(
        0,
        0,
        W,
        H
    );


    /* SKY LIGHT */

    ctx.fillStyle =
        "#8bd8df";

    ctx.fillRect(
        0,
        H * .35,
        W,
        H * .35
    );
}


/* =========================
   CLOUD
========================= */

function drawClouds() {

    ctx.fillStyle =
        "rgba(255,255,255,.75)";


    for (
        const cloud of clouds
    ) {

        const x =
            Math.floor(
                cloud.x
            );

        const y =
            Math.floor(
                cloud.y
            );

        const s =
            cloud.size;


        /* Pixel cloud */

        ctx.fillRect(
            x,
            y,
            55 * s,
            14 * s
        );

        ctx.fillRect(
            x + 10 * s,
            y - 8 * s,
            25 * s,
            22 * s
        );

        ctx.fillRect(
            x + 25 * s,
            y - 13 * s,
            22 * s,
            27 * s
        );
    }
}


/* =========================
   PIPES
========================= */

function drawPipes() {

    for (
        const pipe of pipes
    ) {

        drawPipe(
            pipe.x,
            0,
            world.pipeWidth,
            pipe.top,
            true
        );


        drawPipe(
            pipe.x,

            pipe.top +
            pipe.gap,

            world.pipeWidth,

            H -
            world.groundHeight -
            pipe.top -
            pipe.gap,

            false
        );
    }
}


/* =========================
   PIXEL PIPE
========================= */

function drawPipe(
    x,
    y,
    width,
    height,
    top
) {

    if (
        height <= 0
    ) {
        return;
    }


    x =
        Math.floor(x);


    /* MAIN PIPE */

    ctx.fillStyle =
        "#5bbd3e";

    ctx.fillRect(
        x,
        y,
        width,
        height
    );


    /* DARK SIDE */

    ctx.fillStyle =
        "#398b32";

    ctx.fillRect(
        x,
        y,
        9,
        height
    );


    /* LIGHT SIDE */

    ctx.fillStyle =
        "#8add4d";

    ctx.fillRect(
        x + 11,
        y,
        12,
        height
    );


    /* DARK EDGE */

    ctx.fillStyle =
        "#286e2d";

    ctx.fillRect(
        x + width - 7,
        y,
        7,
        height
    );


    /* PIPE CAP */

    const capHeight =
        13;

    const capX =
        x - 5;

    const capWidth =
        width + 10;


    if (top) {

        const capY =
            height -
            capHeight;

        drawPipeCap(
            capX,
            capY,
            capWidth,
            capHeight
        );

    } else {

        drawPipeCap(
            capX,
            y,
            capWidth,
            capHeight
        );
    }
}


/* =========================
   PIPE CAP
========================= */

function drawPipeCap(
    x,
    y,
    width,
    height
) {

    ctx.fillStyle =
        "#4da83b";

    ctx.fillRect(
        x,
        y,
        width,
        height
    );


    ctx.fillStyle =
        "#91e45a";

    ctx.fillRect(
        x + 8,
        y + 2,
        12,
        height - 4
    );


    ctx.fillStyle =
        "#286e2d";

    ctx.fillRect(
        x + width - 7,
        y,
        7,
        height
    );


    ctx.strokeStyle =
        "#205d2b";

    ctx.lineWidth = 3;

    ctx.strokeRect(
        x,
        y,
        width,
        height
    );
}


/* =========================
   GROUND
========================= */

function drawGround() {

    const y =
        H -
        world.groundHeight;


    /* GRASS */

    ctx.fillStyle =
        "#73bf45";

    ctx.fillRect(
        0,
        y,
        W,
        world.groundHeight
    );


    /* GRASS TOP */

    ctx.fillStyle =
        "#4d9c35";

    ctx.fillRect(
        0,
        y,
        W,
        8
    );


    /* DIRT */

    ctx.fillStyle =
        "#ded28b";

    ctx.fillRect(
        0,
        y + 8,
        W,
        22
    );


    /* DIRT DARK */

    ctx.fillStyle =
        "#b6a85f";


    const offset =
        Math.floor(
            performance.now() *
            speed /
            1000
        ) % 32;


    for (
        let x =
            -32 + offset;

        x < W + 32;

        x += 32
    ) {

        ctx.fillRect(
            x,
            y + 14,
            12,
            5
        );

        ctx.fillRect(
            x + 18,
            y + 25,
            7,
            4
        );
    }


    /* GRASS PIXELS */

    ctx.fillStyle =
        "#397f2f";


    for (
        let x =
            -20 + offset;

        x < W;

        x += 26
    ) {

        ctx.fillRect(
            x,
            y,
            6,
            4
        );
    }
}


/* =========================
   PIXEL BIRD
========================= */

function drawBird() {

    ctx.save();


    ctx.translate(
        Math.floor(bird.x),
        Math.floor(bird.y)
    );


    ctx.rotate(
        bird.rotation
    );


    const pixel = 4;


    /*
       SHADOW
    */

    ctx.fillStyle =
        "rgba(0,0,0,.18)";

    ctx.fillRect(
        -15,
        18,
        28,
        5
    );


    /*
       TAIL
    */

    ctx.fillStyle =
        "#e4a923";

    ctx.fillRect(
        -18,
        0,
        10,
        5
    );

    ctx.fillRect(
        -22,
        5,
        10,
        5
    );


    /*
       BODY OUTLINE
    */

    ctx.fillStyle =
        "#8b621c";


    ctx.fillRect(
        -16,
        -12,
        28,
        25
    );

    ctx.fillRect(
        -12,
        -16,
        20,
        33
    );


    /*
       BODY
    */

    ctx.fillStyle =
        "#f6d53d";


    ctx.fillRect(
        -12,
        -12,
        20,
        25
    );

    ctx.fillRect(
        -16,
        -7,
        28,
        17
    );


    /*
       BODY LIGHT
    */

    ctx.fillStyle =
        "#ffe75a";

    ctx.fillRect(
        -9,
        -10,
        13,
        13
    );


    /*
       BELLY
    */

    ctx.fillStyle =
        "#fff0a0";

    ctx.fillRect(
        -7,
        1,
        13,
        9
    );


    /*
       WING
    */

    const wing =
        Math.sin(
            bird.wing
        ) > 0
            ? 2
            : 7;


    ctx.fillStyle =
        "#d9a928";


    ctx.fillRect(
        -13,
        wing,
        14,
        9
    );


    ctx.fillStyle =
        "#f0bd2e";

    ctx.fillRect(
        -10,
        wing + 2,
        10,
        5
    );


    /*
       EYE WHITE
    */

    ctx.fillStyle =
        "#ffffff";

    ctx.fillRect(
        4,
        -11,
        10,
        12
    );


    /*
       EYE BLACK
    */

    ctx.fillStyle =
        "#222";

    ctx.fillRect(
        9,
        -8,
        5,
        7
    );


    /*
       BEAK
    */

    ctx.fillStyle =
        "#d96e22";

    ctx.fillRect(
        13,
        -2,
        12,
        7
    );

    ctx.fillRect(
        18,
        3,
        7,
        5
    );


    ctx.fillStyle =
        "#ff9e29";

    ctx.fillRect(
        14,
        -2,
        10,
        3
    );


    /*
       TOP FEATHER
    */

    ctx.fillStyle =
        "#e0ad28";

    ctx.fillRect(
        -7,
        -17,
        7,
        5
    );

    ctx.fillRect(
        -2,
        -20,
        6,
        6
    );


    ctx.restore();
}


/* =========================
   PARTICLES
========================= */

function drawParticles() {

    for (
        const particle of particles
    ) {

        ctx.globalAlpha =
            Math.max(
                0,
                particle.life
            );

        ctx.fillStyle =
            particle.color;

        ctx.fillRect(
            Math.floor(
                particle.x
            ),
            Math.floor(
                particle.y
            ),
            particle.size,
            particle.size
        );
    }


    ctx.globalAlpha = 1;
}


/* =========================
   INPUT
========================= */

canvas.addEventListener(
    "pointerdown",
    function(e) {

        if (
            gameState ===
            "playing"
        ) {

            flap();
        }

    }
);


/* =========================
   KEYBOARD
========================= */

window.addEventListener(
    "keydown",
    function(e) {

        if (
            e.code ===
                "Space" ||

            e.code ===
                "ArrowUp"
        ) {

            e.preventDefault();


            if (
                gameState ===
                "menu"
            ) {

                startGame();

            } else {

                flap();
            }
        }


        if (
            e.code ===
                "KeyP" ||

            e.code ===
                "Escape"
        ) {

            togglePause();
        }


        if (
            e.code ===
                "KeyR" &&

            gameState ===
                "over"
        ) {

            startGame();
        }

    }
);


/* =========================
   BUTTON
========================= */

document
    .getElementById("start-btn")
    .onclick =
    startGame;


document
    .getElementById("restart-btn")
    .onclick =
    startGame;


document
    .getElementById("resume-btn")
    .onclick =
    togglePause;


document
    .getElementById("pause-btn")
    .onclick =
    togglePause;


/* =========================
   GAME LOOP
========================= */

function gameLoop(time) {

    const dt =
        Math.min(
            (time -
                lastTime) /
                1000 || 0,

            .033
        );


    lastTime =
        time;


    update(dt);

    draw();


    requestAnimationFrame(
        gameLoop
    );
}


/* =========================
   RUN
========================= */

resize();

requestAnimationFrame(
    gameLoop
);