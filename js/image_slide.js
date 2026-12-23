// Adds one copy of the photos so the strip in film1.css can loop without a join
const strip = document.getElementById('images-slide');
const photos = [...strip.children];

photos.forEach((photo) => {
    const copy = photo.cloneNode();
    copy.setAttribute('aria-hidden', 'true');
    strip.append(copy);
});
strip.style.setProperty('--count', photos.length);
strip.classList.add('moving');
