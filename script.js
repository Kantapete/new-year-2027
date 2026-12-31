
/* ==================================================
   INTERACTIVE NEW YEAR 2027
   Created by นวรัตน์
   Version 1.0

   STEP 04 — VISUAL EFFECTS ENGINE
================================================== */

'use strict';


/* ==================================================
   01. EFFECT CONFIGURATION
================================================== */

const EFFECT_CONFIG = {

    colors: [

        '#D4AF37',
        '#F5E6C8',
        '#FFF8E7',
        '#FFD700',
        '#FFFFFF',
        '#FF9F68',
        '#FF6685',
        '#8DB8FF',
        '#B8A1FF'

    ],

    maxParticles: 900,

    mobileMaxParticles: 350,

    maxPixelRatio: 2

};


/* ==================================================
   02. DEVICE DETECTION
================================================== */

const isMobile = window.matchMedia(
    '(max-width: 768px)'
).matches;

const motionPreference = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

const particleLimit = isMobile
    ? EFFECT_CONFIG.mobileMaxParticles
    : EFFECT_CONFIG.maxParticles;


/* ==================================================
   03. CANVAS INITIALIZATION
================================================== */

const fireworksCanvas =
    document.getElementById('fireworks-canvas');

const confettiCanvas =
    document.getElementById('confetti-canvas');

const fireworksCtx =
    fireworksCanvas.getContext('2d');

const confettiCtx =
    confettiCanvas.getContext('2d');

let canvasWidth = window.innerWidth;

let canvasHeight = window.innerHeight;

let fireworksParticles = [];

let confettiParticles = [];

let effectTimers = new Set();

let animationFrame = null;


/* ==================================================
   04. HELPER FUNCTIONS
================================================== */

function random(min, max) {

    return Math.random() * (max - min) + min;

}

function randomColor() {

    const colors = EFFECT_CONFIG.colors;

    return colors[
        Math.floor(Math.random() * colors.length)
    ];

}

function limitParticles(particles) {

    if (particles.length > particleLimit) {

        particles.splice(
            0,
            particles.length - particleLimit
        );

    }

}


/* ==================================================
   05. RESPONSIVE CANVAS
================================================== */

function resizeCanvas() {

    canvasWidth = window.innerWidth;

    canvasHeight = window.innerHeight;

    const pixelRatio = Math.min(

        window.devicePixelRatio || 1,

        EFFECT_CONFIG.maxPixelRatio

    );

    [fireworksCanvas, confettiCanvas].forEach(canvas => {

        canvas.width =
            Math.round(canvasWidth * pixelRatio);

        canvas.height =
            Math.round(canvasHeight * pixelRatio);

        canvas.style.width =
            `${canvasWidth}px`;

        canvas.style.height =
            `${canvasHeight}px`;

        const ctx = canvas.getContext('2d');

        ctx.setTransform(
            pixelRatio, 0, 0, pixelRatio, 0, 0
        );

    });

}

window.addEventListener(
    'resize',
    resizeCanvas
);

resizeCanvas();


/* ==================================================
   06. FIREWORK PARTICLE CLASS
================================================== */

class FireworkParticle {

    constructor(x, y, color) {

        this.x = x;

        this.y = y;

        this.color = color;

        const angle = random(
            0,
            Math.PI * 2
        );

        const speed = random(1, 7);

        this.vx = Math.cos(angle) * speed;

        this.vy = Math.sin(angle) * speed;

        this.gravity = 0.045;

        this.friction = 0.985;

        this.alpha = 1;

        this.decay = random(0.009, 0.019);

        this.size = random(1, 2.8);

        this.previousX = x;

        this.previousY = y;

    }

    update(delta) {

        this.previousX = this.x;

        this.previousY = this.y;

        this.vx *= Math.pow(
            this.friction,
            delta
        );

        this.vy *= Math.pow(
            this.friction,
            delta
        );

        this.vy += this.gravity * delta;

        this.x += this.vx * delta;

        this.y += this.vy * delta;

        this.alpha -= this.decay * delta;

    }

    draw(ctx) {

        ctx.save();

        ctx.globalAlpha = Math.max(
            0,
            this.alpha
        );

        ctx.strokeStyle = this.color;

        ctx.fillStyle = this.color;

        ctx.lineWidth = this.size;

        ctx.lineCap = 'round';

        ctx.beginPath();

        ctx.moveTo(
            this.previousX,
            this.previousY
        );

        ctx.lineTo(
            this.x,
            this.y
        );

        ctx.stroke();

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.size / 2,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();

    }

}


/* ==================================================
   07. CONFETTI PARTICLE CLASS
================================================== */

class ConfettiParticle {

    constructor(x, y, color) {

        this.x = x;

        this.y = y;

        this.color = color;

        this.width = random(5, 11);

        this.height = random(3, 7);

        this.vx = random(-6, 6);

        this.vy = random(-12, -3);

        this.gravity = random(0.08, 0.16);

        this.rotation = random(
            0,
            Math.PI * 2
        );

        this.rotationSpeed =
            random(-0.15, 0.15);

        this.alpha = 1;

        this.decay = random(0.004, 0.009);

    }

    update(delta) {

        this.vx *= Math.pow(0.99, delta);

        this.vy += this.gravity * delta;

        this.x += this.vx * delta;

        this.y += this.vy * delta;

        this.rotation +=
            this.rotationSpeed * delta;

        this.alpha -= this.decay * delta;

    }

    draw(ctx) {

        ctx.save();

        ctx.globalAlpha = Math.max(
            0,
            this.alpha
        );

        ctx.translate(
            this.x,
            this.y
        );

        ctx.rotate(
            this.rotation
        );

        ctx.fillStyle =
            this.color;

        ctx.fillRect(

            -this.width / 2,

            -this.height / 2,

            this.width,

            this.height

        );

        ctx.restore();

    }

}


/* ==================================================
   08. CREATE FIREWORK EXPLOSION
================================================== */

function createFirework(
    x,
    y,
    color = randomColor()
) {

    if (motionPreference.matches) return;

    const particleCount = isMobile
        ? 45
        : 85;

    for (
        let i = 0;
        i < particleCount;
        i++
    ) {

        fireworksParticles.push(

            new FireworkParticle(
                x,
                y,
                color
            )

        );

    }

    limitParticles(fireworksParticles);

    startEffectLoop();

}


/* ==================================================
   09. CREATE CONFETTI EXPLOSION
================================================== */

function createConfetti(
    x = canvasWidth / 2,
    y = canvasHeight / 2,
    amount = 100
) {

    if (motionPreference.matches) return;

    const count = Math.min(

        amount,

        isMobile ? 80 : 180

    );

    for (
        let i = 0;
        i < count;
        i++
    ) {

        confettiParticles.push(

            new ConfettiParticle(

                x,

                y,

                randomColor()

            )

        );

    }

    limitParticles(confettiParticles);

    startEffectLoop();

}


/* ==================================================
   10. GOLDEN SPARKLE BURST
================================================== */

function createSparkles(
    x = canvasWidth / 2,
    y = canvasHeight / 2
) {

    if (motionPreference.matches) return;

    const colors = [

        '#D4AF37',

        '#FFF1BD',

        '#FFFFFF'

    ];

    colors.forEach(color => {

        createFirework(
            x,
            y,
            color
        );

    });

}


/* ==================================================
   11. FIREWORK SHOW
================================================== */

function startFireworks(
    duration = 5000
) {

    if (motionPreference.matches) return;

    const endTime =
        performance.now() + duration;

    function launch() {

        if (
            performance.now() >= endTime ||
            document.hidden
        ) {

            return;

        }

        createFirework(

            random(
                canvasWidth * 0.12,
                canvasWidth * 0.88
            ),

            random(
                canvasHeight * 0.12,
                canvasHeight * 0.55
            )

        );

        const timer = setTimeout(() => {

            effectTimers.delete(timer);

            launch();

        }, random(350, 700));

        effectTimers.add(timer);

    }

    launch();

}


/* ==================================================
   12. GRAND CELEBRATION
================================================== */

function celebrate(
    duration = 5000
) {

    startFireworks(duration);

    createConfetti(

        canvasWidth * 0.2,

        canvasHeight * 0.75,

        100

    );

    createConfetti(

        canvasWidth * 0.8,

        canvasHeight * 0.75,

        100

    );

}


/* ==================================================
   13. PARTICLE ANIMATION LOOP
================================================== */

let previousFrameTime = 0;

function animateEffects(timestamp) {

    const delta = previousFrameTime

        ? Math.min(
            (timestamp - previousFrameTime) / 16.67,
            2
        )

        : 1;

    previousFrameTime = timestamp;

    fireworksCtx.clearRect(

        0, 0,

        canvasWidth,

        canvasHeight

    );

    confettiCtx.clearRect(

        0, 0,

        canvasWidth,

        canvasHeight

    );


    /* Update fireworks */

    fireworksParticles =
        fireworksParticles.filter(particle => {

            particle.update(delta);

            if (particle.alpha <= 0) {

                return false;

            }

            particle.draw(fireworksCtx);

            return true;

        });


    /* Update confetti */

    confettiParticles =
        confettiParticles.filter(particle => {

            particle.update(delta);

            if (

                particle.alpha <= 0 ||

                particle.y > canvasHeight + 50

            ) {

                return false;

            }

            particle.draw(confettiCtx);

            return true;

        });


    /* Stop rendering when no particles remain */

    if (

        fireworksParticles.length > 0 ||

        confettiParticles.length > 0

    ) {

        animationFrame =
            requestAnimationFrame(
                animateEffects
            );

    } else {

        animationFrame = null;

        previousFrameTime = 0;

    }

}


/* ==================================================
   14. START EFFECT LOOP
================================================== */

function startEffectLoop() {

    if (animationFrame === null) {

        previousFrameTime = 0;

        animationFrame =
            requestAnimationFrame(
                animateEffects
            );

    }

}


/* ==================================================
   15. STOP AND CLEAR EFFECTS
================================================== */

function clearEffects() {

    effectTimers.forEach(timer => {

        clearTimeout(timer);

    });

    effectTimers.clear();

    if (animationFrame !== null) {

        cancelAnimationFrame(
            animationFrame
        );

        animationFrame = null;

    }

    previousFrameTime = 0;

    fireworksParticles = [];

    confettiParticles = [];

    fireworksCtx.clearRect(

        0, 0,

        canvasWidth,

        canvasHeight

    );

    confettiCtx.clearRect(

        0, 0,

        canvasWidth,

        canvasHeight

    );

}


/* ==================================================
   16. PERFORMANCE PROTECTION
================================================== */

document.addEventListener(
    'visibilitychange',
    () => {

        if (document.hidden) {

            clearEffects();

        }

    }
);

motionPreference.addEventListener(
    'change',
    event => {

        if (event.matches) {

            clearEffects();

        }

    }
);


/* ==================================================
   17. VISUAL EFFECTS PUBLIC API
================================================== */

window.NewYearEffects = {

    firework: createFirework,

    fireworks: startFireworks,

    confetti: createConfetti,

    sparkles: createSparkles,

    celebrate: celebrate,

    clear: clearEffects

};


/* ==================================================
   18. DEVELOPMENT STATUS
================================================== */

console.log(
    '🎆 New Year 2027 Visual Effects Engine Ready'
);


/* ==================================================
   END OF STEP 04

   STEP 05 — INTERACTIVE SYSTEM
   WILL BE ADDED BELOW
================================================== */

/* ==================================================
   STEP 05 — INTERACTIVE SYSTEM
   INTERACTIVE NEW YEAR 2027
   Created by นวรัตน์
================================================== */

(() => {

    'use strict';

    /* ==============================================
       01. APPLICATION CONFIGURATION
    ============================================== */

    const CONFIG = {

        totalScenes: 8,

        transitionDuration: 350,

        giftOpeningDuration: 1600,

        envelopeOpeningDuration: 850,

        cardRevealDuration: 800,

        countdownFireworksDuration: 6000,

        finaleFireworksDuration: 12000

    };


    /* ==============================================
       02. DOM ELEMENTS
    ============================================== */

    const $ = id => document.getElementById(id);

    const scenes = Array.from(
        document.querySelectorAll('.scene')
    );

    const progressBar = $('progress-bar');

    const giftBox = $('gift-box');

    const countdownNumber = $('countdown-number');

    const countdownCelebration =
        $('countdown-celebration');

    const envelope = $('envelope');

    const letterContent = $('letter-content');

    const letterHint = $('letter-hint');

    const luckyCards = Array.from(
        document.querySelectorAll('.lucky-card')
    );

    const luckyResult = $('lucky-result');

    const luckyTitle = $('lucky-title');

    const luckyMessage = $('lucky-message');

    const wishStars = Array.from(
        document.querySelectorAll('.wish-star')
    );

    const starMessage = $('star-message');

    const starCounter = $('star-counter');

    const starsNextButton = $('stars-next-button');

    const greetingVideo = $('greeting-video');

    const replayButton = $('replay-button');

    const shareButton = $('share-button');

    const shareStatus = $('share-status');

    const soundToggle = $('sound-toggle');

    const backgroundMusic = $('background-music');

    const fireworksSound = $('fireworks-sound');

    const effects = window.NewYearEffects;


    /* ==============================================
       03. APPLICATION STATE
    ============================================== */

    const state = {

        currentScene: 1,

        transitioning: false,

        giftOpened: false,

        envelopeOpened: false,

        luckyCardSelected: false,

        openedStars: new Set(),

        soundEnabled: false,

        timers: new Set()

    };


    /* ==============================================
       04. LUCKY WISH DATABASE
    ============================================== */

    const LUCKY_WISHES = [

        {
            title: 'ปีแห่งความสุข',
            message:
                'ขอให้ทุกเช้าที่ตื่นขึ้นมาเต็มไปด้วยรอยยิ้ม และทุกค่ำคืนจบลงด้วยความสบายใจ'
        },

        {
            title: 'ปีแห่งความสำเร็จ',
            message:
                'ขอให้ทุกความพยายามของคุณนำไปสู่ความสำเร็จที่งดงาม และได้รับผลตอบแทนที่คู่ควร'
        },

        {
            title: 'ปีแห่งความรัก',
            message:
                'ขอให้คุณได้พบกับความรักที่จริงใจ ความสัมพันธ์ที่ดี และผู้คนที่เห็นคุณค่าของคุณ'
        },

        {
            title: 'ปีแห่งโชคลาภ',
            message:
                'ขอให้มีโอกาสดี ๆ เข้ามาอย่างไม่ขาดสาย การเงินมั่นคง และมีความสุขกับสิ่งที่ได้รับ'
        },

        {
            title: 'ปีแห่งการเติบโต',
            message:
                'ขอให้คุณเติบโตขึ้นอย่างงดงาม ได้เรียนรู้สิ่งใหม่ และภูมิใจในตัวเองมากขึ้นทุกวัน'
        },

        {
            title: 'ปีแห่งสุขภาพ',
            message:
                'ขอให้ร่างกายแข็งแรง จิตใจสดใส มีพลังในการทำทุกสิ่งที่ตั้งใจ'
        },

        {
            title: 'ปีแห่งโอกาส',
            message:
                'ขอให้ประตูทุกบานที่คุณเฝ้ารอค่อย ๆ เปิดออก และนำพาคุณไปสู่เส้นทางที่ดี'
        },

        {
            title: 'ปีแห่งความสงบ',
            message:
                'ขอให้เรื่องราวที่หนักใจค่อย ๆ เบาบางลง และมีพื้นที่สำหรับความสุขในทุกวัน'
        },

        {
            title: 'ปีแห่งความฝัน',
            message:
                'ขอให้ความฝันที่เคยอยู่ไกล ค่อย ๆ กลายเป็นความจริงในปีใหม่นี้'
        },

        {
            title: 'ปีแห่งมิตรภาพ',
            message:
                'ขอให้รายล้อมไปด้วยผู้คนที่จริงใจ พร้อมแบ่งปันทั้งรอยยิ้มและความทรงจำที่ดี'
        },

        {
            title: 'ปีแห่งการเริ่มต้นใหม่',
            message:
                'ขอให้ทุกการเริ่มต้นของคุณเต็มไปด้วยความหวัง ความกล้า และโอกาสที่งดงาม'
        },

        {
            title: 'ปีแห่งความสมหวัง',
            message:
                'ขอให้สิ่งที่คุณตั้งใจ สิ่งที่คุณรอคอย และสิ่งที่คุณปรารถนา ค่อย ๆ เป็นจริง'
        },

        {
            title: 'ปีแห่งความมั่นคง',
            message:
                'ขอให้ชีวิต การงาน และการเงินมั่นคงขึ้น พร้อมมีเวลาให้กับสิ่งที่คุณรัก'
        },

        {
            title: 'ปีแห่งรอยยิ้ม',
            message:
                'ขอให้มีเหตุผลดี ๆ ให้ยิ้มได้ในทุกวัน แม้จะเป็นความสุขจากเรื่องเล็ก ๆ ก็ตาม'
        },

        {
            title: 'ปีแห่งสิ่งดี ๆ',
            message:
                'ขอให้ปี 2027 นำพาเรื่องราวดี ๆ ผู้คนดี ๆ และความทรงจำที่สวยงามมาสู่ชีวิตของคุณ'
        }

    ];


    /* ==============================================
       05. FIVE STAR BLESSINGS
    ============================================== */

    const STAR_WISHES = [

        'ขอให้มีความสุขในทุก ๆ วัน',

        'ขอให้สุขภาพแข็งแรง ทั้งร่างกายและจิตใจ',

        'ขอให้ประสบความสำเร็จในทุกสิ่งที่ตั้งใจ',

        'ขอให้พบเจอความรักที่ดีและจริงใจ',

        'ขอให้สมหวังในทุกความปรารถนา'

    ];


    /* ==============================================
       06. TIMER MANAGEMENT
    ============================================== */

    function schedule(callback, delay) {

        const timer = setTimeout(() => {

            state.timers.delete(timer);

            callback();

        }, delay);

        state.timers.add(timer);

        return timer;

    }

    function clearTimers() {

        state.timers.forEach(timer => {

            clearTimeout(timer);

        });

        state.timers.clear();

    }


    /* ==============================================
       07. HELPER FUNCTIONS
    ============================================== */

    function getRandomWish() {

        const index = Math.floor(

            Math.random() * LUCKY_WISHES.length

        );

        return LUCKY_WISHES[index];

    }

    function restartAnimation(element, className) {

        element.classList.remove(className);

        void element.offsetWidth;

        element.classList.add(className);

    }

    function getElementCenter(element) {

        const rect = element.getBoundingClientRect();

        return {

            x: rect.left + rect.width / 2,

            y: rect.top + rect.height / 2

        };

    }

    function scrollToElement(element) {

        const reducedMotion = window.matchMedia(

            '(prefers-reduced-motion: reduce)'

        ).matches;

        element.scrollIntoView({

            behavior: reducedMotion ? 'auto' : 'smooth',

            block: 'center'

        });

    }

    function focusElement(element) {

        if (!element) return;

        element.focus({

            preventScroll: true

        });

    }


    /* ==============================================
       08. PROGRESS SYSTEM
    ============================================== */

    function updateProgress() {

        const progress = (

            state.currentScene / CONFIG.totalScenes

        ) * 100;

        progressBar.style.width = `${progress}%`;

        progressBar.setAttribute(

            'aria-valuenow',

            state.currentScene

        );

        progressBar.setAttribute(

            'aria-valuetext',

            `ฉากที่ ${state.currentScene} จาก 8`

        );

    }


    /* ==============================================
       09. AUDIO HELPERS
       Full media setup will continue in STEP 06
    ============================================== */

    function safePlay(media) {

        if (!media) return Promise.resolve(false);

        return Promise.resolve()

            .then(() => media.play())

            .then(() => true)

            .catch(() => false);

    }

    function updateSoundButton() {

        soundToggle.textContent = state.soundEnabled

            ? '🔊'

            : '🔇';

        soundToggle.setAttribute(

            'aria-pressed',

            String(state.soundEnabled)

        );

        soundToggle.setAttribute(

            'aria-label',

            state.soundEnabled

                ? 'ปิดเสียง'

                : 'เปิดเสียง'

        );

    }

    async function toggleSound() {

        state.soundEnabled = !state.soundEnabled;

        updateSoundButton();

        if (!state.soundEnabled) {

            backgroundMusic.pause();

            fireworksSound.pause();

            return;

        }

        backgroundMusic.volume = 0.35;

        if (state.currentScene === 6 &&
            !greetingVideo.paused) {

            return;

        }

        const played = await safePlay(backgroundMusic);

        if (!state.soundEnabled ||
            (state.currentScene === 6 &&
             !greetingVideo.paused)) {

            backgroundMusic.pause();

        }

        if (!played && state.soundEnabled) {

            state.soundEnabled = false;

            updateSoundButton();

        }

    }

    function playCelebrationSound() {

        if (!state.soundEnabled) return;

        fireworksSound.volume = 0.5;

        fireworksSound.currentTime = 0;

        safePlay(fireworksSound);

    }


    /* ==============================================
       10. SCENE MANAGER
    ============================================== */

    function showScene(sceneNumber) {

        if (

            state.transitioning ||

            sceneNumber < 1 ||

            sceneNumber > CONFIG.totalScenes ||

            sceneNumber === state.currentScene

        ) {

            return;

        }

        const current = $(

            `scene-${state.currentScene}`

        );

        const next = $(

            `scene-${sceneNumber}`

        );

        if (!next) return;

        state.transitioning = true;

        clearTimers();

        effects.clear();

        fireworksSound.pause();

        if (state.currentScene === 6) {

            greetingVideo.pause();

        }

        current.classList.add('scene-exit');

        const reducedMotion = window.matchMedia(

            '(prefers-reduced-motion: reduce)'

        ).matches;

        const duration = reducedMotion

            ? 0

            : CONFIG.transitionDuration;

        schedule(() => {

            scenes.forEach(scene => {

                scene.hidden = true;

                scene.classList.remove(

                    'active',

                    'scene-exit'

                );

            });

            next.hidden = false;

            next.classList.add('active');

            state.currentScene = sceneNumber;

            state.transitioning = false;

            window.scrollTo({

                top: 0,

                behavior: 'instant'

            });

            updateProgress();

            const heading = next.querySelector('h1, h2');

            if (heading) {

                heading.setAttribute('tabindex', '-1');

                focusElement(heading);

            }

            onSceneEnter(sceneNumber);

        }, duration);

    }


    /* ==============================================
       11. SCENE ENTRY CONTROLLER
    ============================================== */

    function onSceneEnter(sceneNumber) {

        switch (sceneNumber) {

            case 1:

                break;

            case 2:

                break;

            case 3:

                startCountdown();

                break;

            case 4:

                break;

            case 5:

                break;

            case 6:

                break;

            case 7:

                updateStarProgress();

                break;

            case 8:

                startGrandFinale();

                break;

        }

    }


    /* ==============================================
       12. GENERAL NAVIGATION BUTTONS
    ============================================== */

    document.querySelectorAll('[data-next]')

        .forEach(button => {

            button.addEventListener('click', () => {

                if (button.hidden ||
                    button.disabled ||
                    !button.closest('.scene.active')) {

                    return;

                }

                const nextScene = Number(

                    button.dataset.next

                );

                showScene(nextScene);

            });

        });


    /* ==============================================
       13. SCENE 02 — GIFT CONTROLLER
    ============================================== */

    function openGift() {

        if (

            state.giftOpened ||

            state.transitioning ||

            state.currentScene !== 2

        ) {

            return;

        }

        state.giftOpened = true;

        giftBox.disabled = true;

        giftBox.style.opacity = '1';

        giftBox.classList.add('opened');

        const center = getElementCenter(giftBox);

        effects.sparkles(

            center.x,

            center.y

        );

        effects.confetti(

            center.x,

            center.y,

            120

        );

        const description = $(

            'scene-2'

        ).querySelector('.scene-description');

        description.textContent =

            'ของขวัญชิ้นนี้คือความสุขที่อยากส่งให้คุณ';

        schedule(() => {

            showScene(3);

        }, CONFIG.giftOpeningDuration);

    }

    giftBox.addEventListener(

        'click',

        openGift

    );


    /* ==============================================
       14. SCENE 03 — COUNTDOWN SYSTEM
    ============================================== */

    function startCountdown() {

        let count = 3;

        countdownNumber.hidden = false;

        countdownCelebration.hidden = true;

        function tick() {

            if (state.currentScene !== 3) return;

            if (count > 0) {

                countdownNumber.textContent = count;

                restartAnimation(

                    countdownNumber,

                    'pulse'

                );

                count--;

                schedule(tick, 1000);

            } else {

                finishCountdown();

            }

        }

        tick();

    }

    function finishCountdown() {

        countdownNumber.hidden = true;

        countdownNumber.classList.remove('pulse');

        countdownCelebration.hidden = false;

        effects.celebrate(

            CONFIG.countdownFireworksDuration

        );

        playCelebrationSound();

    }


    /* ==============================================
       15. SCENE 04 — ENVELOPE CONTROLLER
    ============================================== */

    function openEnvelope() {

        if (

            state.envelopeOpened ||

            state.transitioning ||

            state.currentScene !== 4

        ) {

            return;

        }

        state.envelopeOpened = true;

        envelope.disabled = true;

        envelope.style.opacity = '1';

        envelope.classList.add('opened');

        letterHint.textContent =

            'ข้อความพิเศษกำลังรอคุณอยู่...';

        const center = getElementCenter(envelope);

        effects.sparkles(

            center.x,

            center.y

        );

        schedule(() => {

            letterContent.hidden = false;

            envelope.hidden = true;

            letterHint.hidden = true;

            scrollToElement(letterContent);

        }, CONFIG.envelopeOpeningDuration);

    }

    envelope.addEventListener(

        'click',

        openEnvelope

    );


    /* ==============================================
       16. SCENE 05 — LUCKY WISH SYSTEM
    ============================================== */

    function selectLuckyCard(card) {

        if (

            state.luckyCardSelected ||

            state.transitioning ||

            state.currentScene !== 5

        ) {

            return;

        }

        state.luckyCardSelected = true;

        luckyCards.forEach(item => {

            item.disabled = true;

            item.setAttribute(

                'aria-pressed',

                String(item === card)

            );

        });

        card.classList.add('selected');

        const wish = getRandomWish();

        const center = getElementCenter(card);

        effects.sparkles(

            center.x,

            center.y

        );

        schedule(() => {

            card.querySelector(

                'span:first-child'

            ).textContent = '✧';

            luckyTitle.textContent = wish.title;

            luckyMessage.textContent = wish.message;

            luckyResult.hidden = false;

            scrollToElement(luckyResult);

        }, CONFIG.cardRevealDuration);

    }

    luckyCards.forEach(card => {

        card.setAttribute('aria-pressed', 'false');

        card.addEventListener('click', () => {

            selectLuckyCard(card);

        });

    });


    /* ==============================================
       17. SCENE 06 — VIDEO CONTROLLER
    ============================================== */

    greetingVideo.addEventListener('play', () => {

        backgroundMusic.pause();

    });

    function resumeBackgroundMusic() {

        if (

            state.soundEnabled &&

            !state.transitioning

        ) {

            safePlay(backgroundMusic);

        }

    }

    greetingVideo.addEventListener(

        'pause',

        resumeBackgroundMusic

    );

    greetingVideo.addEventListener(

        'ended',

        resumeBackgroundMusic

    );

    greetingVideo.addEventListener('ended', () => {

        if (state.currentScene === 6) {

            effects.sparkles();

        }

    });


    /* ==============================================
       18. SCENE 07 — TOUCH THE STARS
    ============================================== */

    function updateStarProgress() {

        const opened = state.openedStars.size;

        starCounter.textContent =

            `${opened} / ${STAR_WISHES.length}`;

        starsNextButton.hidden =

            opened !== STAR_WISHES.length;

    }

    function openStar(star) {

        if (

            state.transitioning ||

            state.currentScene !== 7

        ) {

            return;

        }

        const index = Number(

            star.dataset.star

        );

        if (

            !Number.isInteger(index) ||

            index < 0 ||

            index >= STAR_WISHES.length

        ) {

            return;

        }

        const alreadyOpened =

            state.openedStars.has(index);

        state.openedStars.add(index);

        star.classList.add('opened');

        star.setAttribute(

            'aria-pressed',

            'true'

        );

        starMessage.textContent =

            STAR_WISHES[index];

        restartAnimation(

            starMessage,

            'reveal'

        );

        if (!alreadyOpened) {

            const center = getElementCenter(star);

            effects.sparkles(

                center.x,

                center.y

            );

        }

        updateStarProgress();

        if (

            !alreadyOpened &&

            state.openedStars.size ===

                STAR_WISHES.length

        ) {

            effects.confetti(

                window.innerWidth / 2,

                window.innerHeight / 2,

                120

            );

            schedule(() => {

                if (state.currentScene !== 7) return;

                starMessage.textContent =

                    'ขอให้ความสุขทั้ง 5 ประการอยู่กับคุณตลอดปี 2027';

                restartAnimation(

                    starMessage,

                    'reveal'

                );

            }, 1800);

        }

    }

    wishStars.forEach(star => {

        star.setAttribute('aria-pressed', 'false');

        star.addEventListener('click', () => {

            openStar(star);

        });

    });


    /* ==============================================
       19. SCENE 08 — GRAND FINALE
    ============================================== */

    function startGrandFinale() {

        effects.celebrate(

            CONFIG.finaleFireworksDuration

        );

        playCelebrationSound();

        schedule(() => {

            if (state.currentScene !== 8) return;

            effects.confetti(

                window.innerWidth / 2,

                window.innerHeight * 0.75,

                100

            );

        }, 3500);

        schedule(() => {

            if (state.currentScene !== 8) return;

            effects.sparkles(

                window.innerWidth / 2,

                window.innerHeight * 0.35

            );

        }, 7000);

    }


    /* ==============================================
       20. REPLAY SYSTEM
    ============================================== */

    function resetApplication() {

        clearTimers();

        effects.clear();

        state.transitioning = false;

        state.giftOpened = false;

        state.envelopeOpened = false;

        state.luckyCardSelected = false;

        state.openedStars.clear();


        /* Reset gift */

        giftBox.classList.remove('opened');

        giftBox.disabled = false;

        giftBox.style.opacity = '';

        $('scene-2').querySelector(

            '.scene-description'

        ).textContent =

            'ลองสัมผัสกล่องของขวัญดูสิ';


        /* Reset countdown */

        countdownNumber.hidden = false;

        countdownNumber.textContent = '3';

        countdownNumber.classList.remove('pulse');

        countdownCelebration.hidden = true;


        /* Reset envelope */

        envelope.hidden = false;

        envelope.disabled = false;

        envelope.style.opacity = '';

        envelope.classList.remove('opened');

        letterContent.hidden = true;

        letterHint.hidden = false;

        letterHint.textContent =

            'สัมผัสเพื่อเปิดจดหมาย';


        /* Reset lucky cards */

        const cardSymbols = ['✦', '☾', '☀'];

        luckyCards.forEach((card, index) => {

            card.disabled = false;

            card.classList.remove('selected');

            card.setAttribute(

                'aria-pressed',

                'false'

            );

            card.querySelector(

                'span:first-child'

            ).textContent = cardSymbols[index];

        });

        luckyResult.hidden = true;

        luckyTitle.textContent = '';

        luckyMessage.textContent = '';


        /* Reset video */

        greetingVideo.pause();

        if (greetingVideo.readyState > 0) {

            greetingVideo.currentTime = 0;

        }


        /* Reset stars */

        wishStars.forEach(star => {

            star.classList.remove('opened');

            star.setAttribute(

                'aria-pressed',

                'false'

            );

        });

        starMessage.classList.remove('reveal');

        starMessage.textContent =

            'ความสุขกำลังรอคุณอยู่';

        updateStarProgress();


        /* Reset sharing */

        shareStatus.textContent = '';

        shareButton.disabled = false;


        /* Stop celebration audio */

        fireworksSound.pause();

        if (fireworksSound.readyState > 0) {

            fireworksSound.currentTime = 0;

        }


        /* Return to welcome */

        scenes.forEach(scene => {

            scene.hidden = true;

            scene.classList.remove(

                'active',

                'scene-exit'

            );

        });

        state.currentScene = 1;

        $('scene-1').hidden = false;

        $('scene-1').classList.add('active');

        window.scrollTo({

            top: 0,

            behavior: 'instant'

        });

        updateProgress();

        focusElement($('start-button'));

        if (state.soundEnabled) {

            safePlay(backgroundMusic);

        }

    }

    replayButton.addEventListener('click', () => {

        if (state.transitioning) return;

        resetApplication();

    });


    /* ==============================================
       21. SHARE SYSTEM
    ============================================== */

    function isLocalWebsite() {

        const hostname = window.location.hostname;

        return (

            hostname === 'localhost' ||

            hostname === '127.0.0.1' ||

            hostname === '[::1]' ||

            window.location.protocol === 'file:'

        );

    }

    async function shareWebsite() {

        if (shareButton.disabled) return;

        if (isLocalWebsite()) {

            shareStatus.textContent =

                'เว็บไซต์ยังอยู่ในเครื่องทดสอบ กรุณาเผยแพร่เว็บไซต์ก่อนแชร์ให้ผู้อื่น';

            return;

        }

        const shareURL = new URL(

            window.location.href

        );

        shareURL.hash = '';

        shareURL.search = '';

        const shareData = {

            title: 'Happy New Year 2027',

            text:

                'มีของขวัญและคำอวยพรพิเศษสำหรับคุณ ขอให้ปี 2027 เป็นปีที่เต็มไปด้วยความสุข ✨',

            url: shareURL.href

        };

        shareButton.disabled = true;

        shareStatus.textContent = '';

        try {

            if (navigator.share) {

                try {

                    await navigator.share(shareData);

                    shareStatus.textContent =

                        'ดำเนินการแชร์เรียบร้อยแล้ว';

                    return;

                } catch (error) {

                    if (error.name === 'AbortError') {

                        return;

                    }

                }

            }

            if (navigator.clipboard &&
                window.isSecureContext) {

                await navigator.clipboard.writeText(

                    shareURL.href

                );

                shareStatus.textContent =

                    'คัดลอกลิงก์เรียบร้อยแล้ว ส่งต่อความสุขได้เลย!';

            } else {

                shareStatus.textContent =

                    'กรุณาคัดลอกลิงก์จากแถบที่อยู่ของเบราว์เซอร์';

            }

        } catch (error) {

            shareStatus.textContent =

                'ไม่สามารถแชร์อัตโนมัติได้ กรุณาคัดลอกลิงก์จากเบราว์เซอร์';

        } finally {

            shareButton.disabled = false;

        }

    }

    shareButton.addEventListener(

        'click',

        shareWebsite

    );


    /* ==============================================
       22. SOUND CONTROL
    ============================================== */

    soundToggle.addEventListener(

        'click',

        toggleSound

    );


    /* ==============================================
       23. VISIBILITY PROTECTION
    ============================================== */

    document.addEventListener(

        'visibilitychange',

        () => {

            if (document.hidden) {

                backgroundMusic.pause();

                fireworksSound.pause();

                greetingVideo.pause();

                effects.clear();

            } else if (

                state.soundEnabled &&

                (

                    state.currentScene !== 6 ||

                    greetingVideo.paused

                )

            ) {

                safePlay(backgroundMusic);

            }

        }

    );


    /* ==============================================
       24. INITIALIZE APPLICATION
    ============================================== */

    function initializeApplication() {

        scenes.forEach(scene => {

            const isFirst = scene.id === 'scene-1';

            scene.hidden = !isFirst;

            scene.classList.toggle(

                'active',

                isFirst

            );

        });

        state.currentScene = 1;

        updateProgress();

        updateStarProgress();

        updateSoundButton();

        console.log(

            '✨ New Year 2027 Interactive System Ready'

        );

        console.log(

            '✓ All 8 Scenes Initialized'

        );

    }

    initializeApplication();

})();


/* ==================================================
   END OF STEP 05 — INTERACTIVE SYSTEM
================================================== */

/* ==================================================
   STEP 06.3 — WAV SOUND EFFECTS SYSTEM
   INTERACTIVE NEW YEAR 2027
   Version 1.1
   Created by นวรัตน์
================================================== */

(() => {

    'use strict';

    /* ==============================================
       01. AUDIO CONFIGURATION
    ============================================== */

    const SFX_CONFIG = {

        gift: {
            file: 'assets/audio/gift.wav',
            volume: 0.55
        },

        countdown: {
            file: 'assets/audio/countdown.wav',
            volume: 0.45
        },

        envelope: {
            file: 'assets/audio/envelope.wav',
            volume: 0.40
        },

        card: {
            file: 'assets/audio/card.wav',
            volume: 0.50
        },

        star: {
            file: 'assets/audio/star.wav',
            volume: 0.45
        }

    };


    /* ==============================================
       02. DOM ELEMENTS
    ============================================== */

    const $ = id => document.getElementById(id);

    const soundToggle = $('sound-toggle');

    const backgroundMusic = $('background-music');

    const fireworksSound = $('fireworks-sound');

    const countdownNumber = $('countdown-number');

    const giftBox = $('gift-box');

    const envelope = $('envelope');

    const replayButton = $('replay-button');

    const greetingVideo = $('greeting-video');

    const luckyCards = document.querySelectorAll(
        '.lucky-card'
    );

    const wishStars = document.querySelectorAll(
        '.wish-star'
    );

    const scenes = document.querySelectorAll(
        '.scene'
    );


    /* ==============================================
       03. AUDIO LIBRARY
    ============================================== */

    const sounds = {};

    Object.entries(SFX_CONFIG).forEach(
        ([name, config]) => {

            const audio = new Audio(config.file);

            audio.preload = 'auto';

            audio.volume = config.volume;

            audio.loop = false;

            audio.addEventListener('error', () => {

                console.warn(
                    `Cannot load SFX: ${config.file}`
                );

            });

            sounds[name] = audio;

        }
    );


    /* ==============================================
       04. SOUND PERMISSION
    ============================================== */

    function isSoundEnabled() {

        return soundToggle.getAttribute(
            'aria-pressed'
        ) === 'true';

    }

    function isSceneActive(number) {

        const scene = $(`scene-${number}`);

        return Boolean(
            scene &&
            !scene.hidden &&
            scene.classList.contains('active')
        );

    }


    /* ==============================================
       05. AUDIO HELPERS
    ============================================== */

    function stopAudio(audio) {

        if (!audio) return;

        audio.pause();

        try {

            if (audio.readyState > 0) {

                audio.currentTime = 0;

            }

        } catch (error) {

            console.warn('Audio reset unavailable');

        }

    }

    function playSFX(name) {

        if (!isSoundEnabled()) return;

        if (document.hidden) return;

        if (isSceneActive(6)) return;

        const audio = sounds[name];

        if (!audio) return;

        try {

            stopAudio(audio);

            audio.volume = SFX_CONFIG[name].volume;

            const playback = audio.play();

            if (playback) {

                playback.catch(error => {

                    console.warn(
                        `SFX playback: ${name}`,
                        error.message
                    );

                });

            }

        } catch (error) {

            console.warn(
                `SFX error: ${name}`,
                error.message
            );

        }

    }

    function stopAllSFX() {

        Object.values(sounds).forEach(stopAudio);

    }


    /* ==============================================
       06. SCENE 02 — GIFT OPENING
    ============================================== */

    giftBox.addEventListener('click', () => {

        if (!isSceneActive(2)) return;

        if (giftBox.classList.contains('opened')) {

            return;

        }

        playSFX('gift');

    }, true);


    /* ==============================================
       07. SCENE 03 — COUNTDOWN
    ============================================== */

    let lastCountdown = null;

    function checkCountdown() {

        if (!isSceneActive(3)) {

            lastCountdown = null;

            return;

        }

        if (countdownNumber.hidden) return;

        const value = countdownNumber
            .textContent
            .trim();

        if (

            ['3', '2', '1'].includes(value) &&

            value !== lastCountdown

        ) {

            lastCountdown = value;

            playSFX('countdown');

        }

    }

    const countdownObserver = new MutationObserver(
        checkCountdown
    );

    countdownObserver.observe(countdownNumber, {

        childList: true,

        characterData: true,

        subtree: true,

        attributes: true,

        attributeFilter: ['hidden', 'class']

    });


    /* ==============================================
       08. SCENE 04 — ENVELOPE OPENING
    ============================================== */

    envelope.addEventListener('click', () => {

        if (!isSceneActive(4)) return;

        if (envelope.classList.contains('opened')) {

            return;

        }

        playSFX('envelope');

    }, true);


    /* ==============================================
       09. SCENE 05 — LUCKY CARD
    ============================================== */

    luckyCards.forEach(card => {

        card.addEventListener('click', () => {

            if (!isSceneActive(5)) return;

            if (card.disabled) return;

            if (document.querySelector(
                '.lucky-card.selected'
            )) {

                return;

            }

            playSFX('card');

        }, true);

    });


    /* ==============================================
       10. SCENE 07 — TOUCH THE STARS
    ============================================== */

    wishStars.forEach(star => {

        star.addEventListener('click', () => {

            if (!isSceneActive(7)) return;

            if (star.classList.contains('opened')) {

                return;

            }

            playSFX('star');

        }, true);

    });


    /* ==============================================
       11. SCENE CHANGE MANAGEMENT
    ============================================== */

    let previousScene = null;

    function checkSceneChange() {

        const activeScene = document.querySelector(
            '.scene.active:not([hidden])'
        );

        if (!activeScene) return;

        if (activeScene.id === previousScene) {

            return;

        }

        previousScene = activeScene.id;

        stopAllSFX();

        lastCountdown = null;

        if (activeScene.id === 'scene-3') {

            checkCountdown();

        }

    }

    const sceneObserver = new MutationObserver(
        checkSceneChange
    );

    scenes.forEach(scene => {

        sceneObserver.observe(scene, {

            attributes: true,

            attributeFilter: ['class', 'hidden']

        });

    });

    checkSceneChange();


    /* ==============================================
       12. MASTER SOUND CONTROL
    ============================================== */

    const soundObserver = new MutationObserver(() => {

        if (!isSoundEnabled()) {

            stopAllSFX();

            stopAudio(fireworksSound);

        }

    });

    soundObserver.observe(soundToggle, {

        attributes: true,

        attributeFilter: ['aria-pressed']

    });


    /* ==============================================
       13. VIDEO PROTECTION
    ============================================== */

    greetingVideo.addEventListener('play', () => {

        stopAllSFX();

        stopAudio(fireworksSound);

    });


    /* ==============================================
       14. REPLAY PROTECTION
    ============================================== */

    replayButton.addEventListener('click', () => {

        stopAllSFX();

        stopAudio(fireworksSound);

        lastCountdown = null;

    });


    /* ==============================================
       15. PAGE VISIBILITY
    ============================================== */

    document.addEventListener(
        'visibilitychange',
        () => {

            if (document.hidden) {

                stopAllSFX();

                stopAudio(fireworksSound);

            }

        }
    );


    /* ==============================================
       16. INITIALIZATION
    ============================================== */

    console.log(
        '🔊 New Year 2027 WAV Sound Effects Ready'
    );

    console.log(
        '✓ Gift Opening Sound'
    );

    console.log(
        '✓ Countdown Sound'
    );

    console.log(
        '✓ Fireworks Sound — STEP 05 Controller'
    );

    console.log(
        '✓ Envelope Opening Sound'
    );

    console.log(
        '✓ Lucky Card Sound'
    );

    console.log(
        '✓ Touch the Stars Sound'
    );

})();


/* ==================================================
   END OF STEP 06.3 — WAV SOUND EFFECTS SYSTEM
================================================== */

/* ==================================================
   STEP 06.5 — CENTRAL AUDIO CONTROLLER
   NEW YEAR 2027
   VERSION 1.0
================================================== */

(() => {

    'use strict';

    /* ==========================================
       01. CONFIGURATION
    ========================================== */

    const AUDIO_CONFIG = Object.freeze({

        backgroundVolume: 0.35,

        fireworksVolume: 0.50,

        videoVolume: 0.80,

        resumeDelay: 400

    });


    /* ==========================================
       02. DOM ELEMENTS
    ========================================== */

    const backgroundMusic =
        document.getElementById('background-music');

    const fireworksSound =
        document.getElementById('fireworks-sound');

    const greetingVideo =
        document.getElementById('greeting-video');

    const soundToggle =
        document.getElementById('sound-toggle');

    const replayButton =
        document.getElementById('replay-button');

    const scenes =
        Array.from(document.querySelectorAll('.scene'));


    if (
        !backgroundMusic ||
        !fireworksSound ||
        !greetingVideo ||
        !soundToggle
    ) {

        console.warn(
            '[Audio Controller] Required elements missing'
        );

        return;

    }


    /* ==========================================
       03. STATE
    ========================================== */

    let currentScene = null;

    let resumeTimer = null;

    let videoPausedByVisibility = false;

    let replayPending = false;

    let playRequest = 0;


    /* ==========================================
       04. HELPERS
    ========================================== */

    function isSoundEnabled() {

        return soundToggle.getAttribute(
            'aria-pressed'
        ) === 'true';

    }


    function getActiveScene() {

        return scenes.find(scene =>

            scene.classList.contains('active') &&
            !scene.hidden

        ) || null;

    }


    function isVideoScene() {

        return getActiveScene()?.id === 'scene-6';

    }


    function isVideoPlaying() {

        return (

            isVideoScene() &&
            !greetingVideo.paused &&
            !greetingVideo.ended

        );

    }


    function clearResumeTimer() {

        if (resumeTimer !== null) {

            clearTimeout(resumeTimer);

            resumeTimer = null;

        }

    }


    function pauseBackground() {

        playRequest++;

        backgroundMusic.pause();

    }


    function stopFireworks() {

        fireworksSound.pause();

        try {

            fireworksSound.currentTime = 0;

        } catch (error) {

            // Media may not be ready.

        }

    }


    /* ==========================================
       05. VOLUME SETTINGS
    ========================================== */

    function applyVolume() {

        backgroundMusic.volume =
            AUDIO_CONFIG.backgroundVolume;

        fireworksSound.volume =
            AUDIO_CONFIG.fireworksVolume;

        greetingVideo.volume =
            AUDIO_CONFIG.videoVolume;

        greetingVideo.muted =
            !isSoundEnabled();

    }


    /* ==========================================
       06. BACKGROUND MUSIC CONTROL
    ========================================== */

    async function resumeBackground() {

        if (

            !isSoundEnabled() ||
            document.hidden ||
            isVideoPlaying()

        ) {

            pauseBackground();

            return false;

        }

        if (!backgroundMusic.paused) {

            return true;

        }

        const request = ++playRequest;

        try {

            await backgroundMusic.play();

            if (

                request !== playRequest ||
                !isSoundEnabled() ||
                document.hidden ||
                isVideoPlaying()

            ) {

                if (

                    !isSoundEnabled() ||
                    document.hidden ||
                    isVideoPlaying()

                ) {

                    pauseBackground();

                }

                return false;

            }

            return true;

        } catch (error) {

            console.warn(
                '[Audio Controller] Playback blocked',
                error
            );

            return false;

        }

    }


    function scheduleBackgroundResume() {

        clearResumeTimer();

        resumeTimer = setTimeout(() => {

            resumeTimer = null;

            resumeBackground();

        }, AUDIO_CONFIG.resumeDelay);

    }


    /* ==========================================
       07. MASTER SOUND SYNCHRONIZATION
    ========================================== */

    function synchronizeSound() {

        applyVolume();

        clearResumeTimer();

        if (!isSoundEnabled()) {

            pauseBackground();

            stopFireworks();

            return;

        }

        if (document.hidden || isVideoPlaying()) {

            pauseBackground();

            return;

        }

        scheduleBackgroundResume();

    }


    /* ==========================================
       08. VIDEO EVENTS
    ========================================== */

    greetingVideo.addEventListener('play', () => {

        if (!isVideoScene() || document.hidden) {

            greetingVideo.pause();

            return;

        }

        clearResumeTimer();

        pauseBackground();

        stopFireworks();

        greetingVideo.muted =
            !isSoundEnabled();

    });


    greetingVideo.addEventListener('playing', () => {

        clearResumeTimer();

        pauseBackground();

    });


    greetingVideo.addEventListener('pause', () => {

        if (

            document.hidden ||
            videoPausedByVisibility

        ) {

            return;

        }

        scheduleBackgroundResume();

    });


    greetingVideo.addEventListener('ended', () => {

        videoPausedByVisibility = false;

        scheduleBackgroundResume();

    });


    greetingVideo.addEventListener('error', () => {

        scheduleBackgroundResume();

    });


    /* ==========================================
       09. SCENE MANAGEMENT
    ========================================== */

    function handleSceneChange() {

        const activeScene = getActiveScene();

        if (!activeScene) return;

        const nextScene = activeScene.id;

        if (nextScene === currentScene) return;

        const previousScene = currentScene;

        currentScene = nextScene;

        clearResumeTimer();


        // Leaving video scene.

        if (

            previousScene === 'scene-6' &&
            nextScene !== 'scene-6'

        ) {

            greetingVideo.pause();

            videoPausedByVisibility = false;

        }


        // Entering video scene.

        if (nextScene === 'scene-6') {

            greetingVideo.muted =
                !isSoundEnabled();

        }


        // Reset audio after replay.

        if (

            nextScene === 'scene-1' &&
            replayPending

        ) {

            replayPending = false;

            pauseBackground();

            stopFireworks();

            try {

                backgroundMusic.currentTime = 0;

                greetingVideo.currentTime = 0;

            } catch (error) {

                // Media may not be ready.

            }

        }


        // Restore background music when appropriate.

        if (isVideoPlaying()) {

            pauseBackground();

        } else {

            scheduleBackgroundResume();

        }

    }


    /* ==========================================
       10. PAGE VISIBILITY
    ========================================== */

    document.addEventListener(
        'visibilitychange',
        () => {

            clearResumeTimer();

            if (document.hidden) {

                videoPausedByVisibility =
                    isVideoPlaying();

                pauseBackground();

                stopFireworks();

                greetingVideo.pause();

                return;

            }

            // Do not autoplay a paused greeting video.
            // Let the visitor resume it manually.

            videoPausedByVisibility = false;

            synchronizeSound();

        }
    );


    /* ==========================================
       11. REPLAY CONTROL
    ========================================== */

    replayButton?.addEventListener(

        'click',

        () => {

            replayPending = true;

            clearResumeTimer();

            pauseBackground();

            stopFireworks();

            greetingVideo.pause();

        },

        true

    );


    /* ==========================================
       12. SOUND BUTTON OBSERVER
    ========================================== */

    const soundObserver =
        new MutationObserver(() => {

            synchronizeSound();

        });

    soundObserver.observe(soundToggle, {

        attributes: true,

        attributeFilter: ['aria-pressed']

    });


    /* ==========================================
       13. SCENE OBSERVER
    ========================================== */

    const sceneObserver =
        new MutationObserver(() => {

            handleSceneChange();

        });

    scenes.forEach(scene => {

        sceneObserver.observe(scene, {

            attributes: true,

            attributeFilter: ['class', 'hidden']

        });

    });


    /* ==========================================
       14. BACKGROUND PLAYBACK GUARD
    ========================================== */

    backgroundMusic.addEventListener('play', () => {

        if (

            !isSoundEnabled() ||
            document.hidden ||
            isVideoPlaying()

        ) {

            pauseBackground();

        }

    });


    /* ==========================================
       15. PUBLIC AUDIO API
    ========================================== */

    window.NewYearAudio = Object.freeze({

        isEnabled: isSoundEnabled,

        resume: resumeBackground,

        pause: pauseBackground,

        synchronize: synchronizeSound,

        getScene: () => currentScene,

        getState: () => ({

            soundEnabled: isSoundEnabled(),

            currentScene,

            backgroundPlaying:
                !backgroundMusic.paused,

            videoPlaying:
                isVideoPlaying(),

            pageVisible:
                !document.hidden

        })

    });


    /* ==========================================
       16. INITIALIZATION
    ========================================== */

    currentScene =
        getActiveScene()?.id || 'scene-1';

    applyVolume();

    synchronizeSound();

    console.log(
        '✦ NEW YEAR AUDIO CONTROLLER READY ✦'
    );

})();

/* ==================================================
   END — STEP 06.5 AUDIO CONTROLLER
================================================== */

/* ==================================================
   STEP 06.6 — SOUND CONTROL UI
   NEW YEAR 2027
   VERSION 1.0
================================================== */

(() => {

    'use strict';


    /* ==========================================
       01. DOM ELEMENTS
    ========================================== */

    const soundToggle =
        document.getElementById('sound-toggle');

    if (!soundToggle) return;

    // Prevent duplicate initialization.

    if (soundToggle.dataset.uiInitialized === 'true') {

        return;

    }

    soundToggle.dataset.uiInitialized = 'true';


    /* ==========================================
       02. CONFIGURATION
    ========================================== */

    const CONFIG = Object.freeze({

        toastDuration: 1800,

        enabledLabel: 'SOUND ON',

        disabledLabel: 'SOUND OFF',

        enabledMessage: 'เปิดเสียงประกอบแล้ว',

        disabledMessage: 'ปิดเสียงประกอบแล้ว'

    });


    /* ==========================================
       03. SVG ICONS
    ========================================== */

    const ICONS = {

        enabled: `

            <svg viewBox="0 0 24 24"
                 aria-hidden="true"
                 focusable="false">

                <path d="M11 5L6 9H3V15H6L11 19V5Z"/>

                <path class="sound-wave"
                      d="M15 9A4 4 0 0 1 15 15"/>

                <path class="sound-wave sound-wave-outer"
                      d="M18 5A9 9 0 0 1 18 19"/>

            </svg>

        `,

        disabled: `

            <svg viewBox="0 0 24 24"
                 aria-hidden="true"
                 focusable="false">

                <path d="M11 5L6 9H3V15H6L11 19V5Z"/>

                <path d="M16 9L22 15"/>

                <path d="M22 9L16 15"/>

            </svg>

        `

    };


    /* ==========================================
       04. UI STATE
    ========================================== */

    let previousState = null;

    let toastTimer = null;


    /* ==========================================
       05. GET SOUND STATE
    ========================================== */

    function isSoundEnabled() {

        return soundToggle.getAttribute(
            'aria-pressed'
        ) === 'true';

    }


    /* ==========================================
       06. CREATE NOTIFICATION TOAST
    ========================================== */

    const toast = document.createElement('div');

    toast.className = 'sound-toast';

    toast.setAttribute('role', 'status');

    toast.setAttribute('aria-live', 'polite');

    toast.setAttribute('aria-atomic', 'true');

    toast.innerHTML = `

        <span class="sound-toast-icon"
              aria-hidden="true"></span>

        <span class="sound-toast-message"></span>

    `;

    document.body.appendChild(toast);

    const toastIcon =
        toast.querySelector('.sound-toast-icon');

    const toastMessage =
        toast.querySelector('.sound-toast-message');


    /* ==========================================
       07. SHOW NOTIFICATION
    ========================================== */

    function showToast(enabled) {

        if (toastTimer !== null) {

            clearTimeout(toastTimer);

        }

        toastIcon.innerHTML = enabled

            ? ICONS.enabled

            : ICONS.disabled;

        toastMessage.textContent = enabled

            ? CONFIG.enabledMessage

            : CONFIG.disabledMessage;

        toast.classList.add('show');

        toastTimer = setTimeout(() => {

            toast.classList.remove('show');

            toastTimer = null;

        }, CONFIG.toastDuration);

    }


    /* ==========================================
       08. UPDATE SOUND BUTTON
    ========================================== */

    function updateSoundUI(notify = true) {

        const enabled = isSoundEnabled();

        const stateChanged =

            previousState !== null &&

            previousState !== enabled;


        // Restore the SVG if the old controller
        // replaces the button content with an emoji.

        if (

            stateChanged ||

            !soundToggle.querySelector('.sound-icon')

        ) {

            soundToggle.innerHTML = `

                <span class="sound-icon">

                    ${enabled

                        ? ICONS.enabled

                        : ICONS.disabled}

                </span>

            `;

        }


        // Update visible label.

        soundToggle.dataset.soundLabel = enabled

            ? CONFIG.enabledLabel

            : CONFIG.disabledLabel;


        // Update tooltip.

        soundToggle.title = enabled

            ? 'กดเพื่อปิดเสียง'

            : 'กดเพื่อเปิดเสียง';


        // Keep the accessible toggle name stable.

        soundToggle.setAttribute(

            'aria-label',

            'เสียงประกอบ'

        );


        // Notify only when the state changes.

        if (notify && stateChanged) {

            showToast(enabled);

        }

        previousState = enabled;

    }


    /* ==========================================
       09. OBSERVE AUDIO CONTROLLER
    ========================================== */

    const soundObserver = new MutationObserver(() => {

        updateSoundUI(true);

    });

    soundObserver.observe(soundToggle, {

        attributes: true,

        attributeFilter: ['aria-pressed'],

        childList: true

    });


    /* ==========================================
       10. PAGE VISIBILITY
    ========================================== */

    document.addEventListener(

        'visibilitychange',

        () => {

            if (document.hidden) {

                toast.classList.remove('show');

                if (toastTimer !== null) {

                    clearTimeout(toastTimer);

                    toastTimer = null;

                }

            } else {

                updateSoundUI(false);

            }

        }

    );


    /* ==========================================
       11. INITIALIZATION
    ========================================== */

    updateSoundUI(false);

    console.log(

        '✦ SOUND CONTROL UI READY ✦'

    );

})();

/* ==================================================
   END — STEP 06.6 SOUND CONTROL UI
================================================== */
