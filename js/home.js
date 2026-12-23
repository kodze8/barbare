const stage = document.getElementById('stage');
const canvas = document.getElementById('fish');
const ctx = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const LEAVE_TIME = 1250;    // ms from the click to the next page
const WAIT = 2500;          // ms without the mouse before the fish wanders off

let size = fitCanvas(canvas);
let fish, shoal, leaving, pointer, last;

function reset() {
    leaving = 0;
    shoal = [];
    pointer = null;
    last = 0;
    document.body.classList.remove('leaving');
    fish = {
        x: calm ? size.width * 0.5 : size.width * 1.3,
        y: size.height * 0.5,
        vx: 0, vy: 0, face: 1, heading: 1, phase: 0,
    };
}

function fishWidth() {
    if (size.width <= 800) return Math.min(size.width * 0.72, 460);
    return Math.max(300, Math.min(size.width * 0.46, 860));
}

/* Where the fish wants to be: at the mouse, or on a lazy round of the screen */
function goal(now) {
    if (pointer && now - pointer.time < WAIT) return pointer;
    const t = now / 1000;
    return {
        x: size.width * (0.5 + 0.26 * Math.cos(t * 0.45)),
        y: size.height * ((size.width <= 800 ? 0.52 : size.height > size.width ? 0.41 : 0.48) + 0.1 * Math.sin(t * 0.9)),
    };
}

function swim(now, dt) {
    const width = fishWidth();
    if (leaving) {
        fish.vx -= size.width * 5 * dt;
        fish.vy *= 0.9;
        fish.heading = 1;
    } else {
        const to = goal(now);
        fish.vx += ((to.x - fish.x) * 5 - fish.vx * 3.6) * dt;
        fish.vy += ((to.y - fish.y) * 5 - fish.vy * 3.6) * dt;
        if (Math.abs(fish.vx) > 45) fish.heading = fish.vx < 0 ? 1 : -1;
    }
    fish.x += fish.vx * dt;
    fish.y += fish.vy * dt;
    fish.face += (fish.heading - fish.face) * (1 - Math.exp(-dt * 9));
    const speed = Math.hypot(fish.vx, fish.vy);
    fish.phase += (3.5 + Math.min(speed / 70, 16)) * dt;
    const dive = Math.atan2(fish.vy, Math.abs(fish.vx) + 260) * 0.7;
    drawFish(ctx, { ...fish, width, tilt: -dive * fish.heading, slice: 5 });
}

function makeShoal() {
    const count = size.width < 700 ? 16 : 26;
    shoal = Array.from({ length: count }, (_, i) => {
        const depth = i / count; // far and small first, near and big last
        return {
            x: size.width * (1.15 + Math.random() * 0.75),
            y: size.height * ((i * 0.618) % 1),
            width: fishWidth() * (0.35 + depth * 0.85),
            speed: size.width * (1.9 + depth * 0.8 + Math.random() * 0.3),
            phase: Math.random() * 6,
        };
    });
}

function frame(now) {
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    ctx.clearRect(0, 0, size.width, size.height);
    swim(now, dt);
    shoal.forEach((one) => {
        one.x -= one.speed * dt;
        one.phase += 20 * dt;
        drawFish(ctx, { ...one, slice: 15 });
    });
    if (!calm) requestAnimationFrame(frame);
}

function start() {
    size = fitCanvas(canvas);
    reset();
    if (calm) frame(0);
}
if (fishPhoto.complete) start();
else fishPhoto.addEventListener('load', start);
if (!calm) requestAnimationFrame(frame);

addEventListener('resize', () => {
    size = fitCanvas(canvas);
    if (calm && fish) { fish.x = size.width / 2; fish.y = size.height / 2; frame(0); }
});
function follow(e) {
    // A finger hides what is under it, so the fish swims just above
    const lift = e.pointerType === 'touch' ? 70 : 0;
    pointer = { x: e.clientX, y: e.clientY - lift, time: performance.now() };
}
addEventListener('pointermove', follow);
addEventListener('pointerdown', follow);
stage.addEventListener('dragstart', (e) => e.preventDefault());

stage.addEventListener('click', (e) => {
    // Let "open in new tab" and similar work normally
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm) return;
    e.preventDefault();
    if (leaving) return;
    leaving = 1;
    makeShoal();
    document.body.classList.add('leaving');
    setTimeout(() => { location.href = stage.href; }, LEAVE_TIME);
});

// Coming back with the Back button: put everything back in place
addEventListener('pageshow', (e) => { if (e.persisted) reset(); });
reset();
