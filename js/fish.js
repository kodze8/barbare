/* The sardine. One still photo, cut into thin upright slices that ride a wave
   growing towards the tail, so it really swims. */

const FISH = { top: 290, height: 255, width: 1080 };

const fishPhoto = new Image();
fishPhoto.src = new URL('../images/web/sardine.webp', document.currentScript.src).href;

/* x, y: middle of the fish. width: on screen. face: 1 looks left, -1 looks right,
   anything between is the fish turning. slice: thinner looks better, costs more */
function drawFish(ctx, { x, y, width, face = 1, tilt = 0, phase = 0, slice = 6 }) {
    if (!fishPhoto.complete || !fishPhoto.naturalWidth) return;
    const scale = width / FISH.width;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(scale * face, scale);
    ctx.translate(-FISH.width / 2, -FISH.height / 2);
    for (let i = 0; i < FISH.width; i += slice) {
        const along = i / FISH.width;
        const bend = (6 + 34 * along * along) * Math.sin(phase - along * 4.5);
        const w = Math.min(slice + 1, FISH.width - i); // overlaps its neighbour, so no gaps
        ctx.drawImage(fishPhoto, i, FISH.top, w, FISH.height, i, bend, w, FISH.height);
    }
    ctx.restore();
}

/* Keeps a canvas sharp and the size of its box */
function fitCanvas(canvas) {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0);
    return { width, height };
}
