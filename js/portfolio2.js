/* ---------- Carousel ---------- */

const banner = document.querySelector('.banner');
const slider = document.querySelector('.slider');
const items = [...document.querySelectorAll('.item')];
const caption = document.getElementById('text');

const STEP = 360 / items.length;    // degrees between two projects
const WHEEL_SPEED = 0.2;            // degrees per pixel scrolled
const DRAG_TURN = 92;               // degrees when dragged by one picture width
const DRAG_THRESHOLD = 8;           // smaller finger movements are taps
const NUDGE = 8;                    // turning this many degrees moves on one project
const WHEEL_PAUSE = 140;            // ms without scrolling before it settles
const SMOOTHING = 110;              // ms, higher is softer
const DRAG_SMOOTHING = 30;          // stays close to the finger
const INTRO_SMOOTHING = 320;
const INTRO_TURN = 40;              // degrees it turns in when the page opens
const LEAN = 6;                     // degrees it leans towards the mouse

let angle = 0;          // what is on screen
let target = 0;         // where it is heading
let restAngle = 0;      // where the current turn started
let lean = 0;           // small extra turn towards the mouse
let smoothing = SMOOTHING;
let frontIndex = -1;
let frame = 0;
let lastTime = 0;

// The shortest signed distance of a card from the front, -180 to 180
function offsetFromFront(index) {
    const degrees = index * STEP + angle;
    return ((degrees + 180) % 360 + 360) % 360 - 180;
}

function draw() {
    slider.style.setProperty('--angle', angle);

    items.forEach((item, index) => {
        const near = Math.max(0, 1 - Math.abs(offsetFromFront(index)) / STEP);
        item.style.setProperty('--lift', near * near * (3 - 2 * near));
    });

    // The name waits until the picture has arrived
    slider.classList.toggle('turning', Math.abs(((angle % STEP) + STEP * 1.5) % STEP - STEP / 2) > LEAN + 4);

    const index = ((Math.round(-angle / STEP) % items.length) + items.length) % items.length;
    if (index !== frontIndex) showName(index);
}

let nameTimer = 0;
function showName(index) {
    const isFirst = frontIndex === -1;
    frontIndex = index;
    items.forEach((item, i) => item.classList.toggle('front', i === index));
    const name = items[index].querySelector('.overlay-text p').innerHTML;
    clearTimeout(nameTimer);
    if (isFirst) {
        caption.innerHTML = name;
        return;
    }
    caption.classList.add('changing');
    nameTimer = setTimeout(() => {
        caption.innerHTML = name;
        caption.classList.remove('changing');
    }, 180);
}

// Based on elapsed time, so it moves the same on every screen
function tick(now) {
    const elapsed = Math.min(now - lastTime, 50);
    lastTime = now;
    const goal = target + lean;
    const softness = drag && wasDragged ? DRAG_SMOOTHING : smoothing;
    angle += (goal - angle) * (1 - Math.exp(-elapsed / softness));
    if (Math.abs(goal - angle) < 0.02) {
        angle = goal;
        smoothing = SMOOTHING;
        frame = 0;
    } else {
        frame = requestAnimationFrame(tick);
    }
    draw();
}

function turnTo(newTarget) {
    target = newTarget;
    if (!frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
    }
}

// Always finish with a project exactly at the front
function settle() {
    const from = Math.round(restAngle / STEP);
    const moved = target - restAngle;
    let to = Math.round(target / STEP);
    if (to === from && Math.abs(moved) > NUDGE) to += Math.sign(moved);
    restAngle = to * STEP;
    turnTo(restAngle);
}

function bringToFront(index) {
    smoothing = SMOOTHING;
    restAngle = target - ((index * STEP + target + 180) % 360 + 360) % 360 + 180;
    turnTo(restAngle);
}

/* Mouse wheel and trackpad */
let wheelTimer = 0;
window.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return; // zooming
    e.preventDefault();
    smoothing = SMOOTHING;
    if (menuIsOpen()) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    // Down or right: next project. Up or left: previous one
    turnTo(target - (e.deltaY + e.deltaX) * unit * WHEEL_SPEED);
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(settle, WHEEL_PAUSE);
}, { passive: false });

/* Dragging, with a finger or the mouse */
let drag = null;
let wasDragged = false;

// The width of the front picture on screen (591 units, see portfolio2.css)
function frontWidth() {
    return slider.offsetWidth / 250 * 591;
}

document.addEventListener('pointerdown', (e) => {
    wasDragged = false;
    if (!e.isPrimary || e.button !== 0 || menuIsOpen()) return;
    if (e.target.closest('#menu-toggle')) return;
    drag = { id: e.pointerId, x: e.clientX, angle, speed: DRAG_TURN / frontWidth() };
});

document.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    // The mouse button was let go outside the window
    if (e.pointerType === 'mouse' && !(e.buttons & 1)) return endDrag(e);
    const distance = e.clientX - drag.x;
    if (!wasDragged && Math.abs(distance) < DRAG_THRESHOLD) return;
    wasDragged = true;
    smoothing = SMOOTHING;
    lean = 0;
    document.body.classList.add('dragging');
    turnTo(drag.angle + distance * drag.speed);
});

function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    document.body.classList.remove('dragging');
    if (wasDragged) settle();
}
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);
// Stop the browser from dragging the picture itself
banner.addEventListener('dragstart', (e) => e.preventDefault());

/* Left and right of the front picture: -1, 1, or 0 when on it */
function sideOf(e) {
    const box = banner.getBoundingClientRect();
    const fromCentre = e.clientX - (box.left + box.width / 2);
    return Math.abs(fromCentre) < frontWidth() / 2 ? 0 : Math.sign(fromCentre);
}

/* Mouse at the side: the carousel leans that way, to show that it turns */
function setLean(side) {
    banner.dataset.side = side;
    if (lean === -side * LEAN) return;
    lean = -side * LEAN;
    turnTo(target);
}
banner.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !drag) setLean(sideOf(e));
});
banner.addEventListener('pointerleave', () => setLean(0));

/* Clicking: the front picture opens its project, everything else turns */
function turnBy(steps) {
    smoothing = SMOOTHING;
    restAngle = Math.round(target / STEP) * STEP - steps * STEP;
    turnTo(restAngle);
}

banner.addEventListener('click', (e) => {
    if (wasDragged) { // the end of a drag is not a click
        e.preventDefault();
        return;
    }
    const index = items.indexOf(e.target.closest('.item'));
    const fromKeyboard = e.detail === 0;
    if (index !== -1 && (index === frontIndex || fromKeyboard)) {
        sessionStorage.setItem('lastProject', index);
        return;
    }
    e.preventDefault();
    if (index !== -1) bringToFront(index);
    else turnBy(sideOf(e));
});

/* Keyboard: arrow keys turn, Tab brings each project to the front */
document.addEventListener('keydown', (e) => {
    if (menuIsOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight') turnBy(1);
    if (e.key === 'ArrowLeft') turnBy(-1);
});
items.forEach((item, index) => {
    const link = item.querySelector('.img-link');
    link.addEventListener('focus', () => {
        if (link.matches(':focus-visible')) bringToFront(index);
    });
});

// Coming back from a project: start with that project at the front
const lastProject = sessionStorage.getItem('lastProject');
sessionStorage.removeItem('lastProject');
if (lastProject !== null && items[lastProject]) {
    angle = target = restAngle = -lastProject * STEP;
} else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // First visit: turn into place, so people see that it moves
    angle = INTRO_TURN;
    smoothing = INTRO_SMOOTHING;
    turnTo(0);
}
draw();

/* ---------- Menu ---------- */

const menuButton = document.getElementById('menu-toggle');

function menuIsOpen() {
    return document.body.classList.contains('menu-open');
}
function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    menuButton.setAttribute('aria-expanded', open);
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    banner.inert = open;
}
menuButton.addEventListener('click', () => setMenu(!menuIsOpen()));
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
});
// Coming back with the Back button: start with the menu closed
window.addEventListener('pageshow', (e) => {
    if (e.persisted) setMenu(false);
});
