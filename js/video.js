// Swaps the cover picture for the YouTube player when it is clicked
const videoBox = document.querySelector('.video-wrapper');

if (videoBox) videoBox.addEventListener('click', () => {
    const player = document.createElement('iframe');
    player.className = 'responsive-video';
    player.src = `https://www.youtube.com/embed/${videoBox.dataset.video}?autoplay=1`;
    player.title = document.title;
    player.allow = 'autoplay; encrypted-media; fullscreen';
    player.allowFullscreen = true;
    videoBox.querySelector('.action').remove();
    videoBox.append(player);
}, { once: true });

// The carousel opens on the project you were last looking at
if (document.body.dataset.project) {
    sessionStorage.setItem('lastProject', document.body.dataset.project);
}

// The next project's picture grows into the main picture of its page
const next = document.querySelector('.next');
if (next) {
    const picture = next.querySelector('img');
    const hero = document.querySelector('.hero');
    next.addEventListener('click', () => {
        hero.style.viewTransitionName = 'none';
        picture.style.viewTransitionName = 'hero';
    });
    window.addEventListener('pageshow', () => {
        hero.style.viewTransitionName = '';
        picture.style.viewTransitionName = '';
    });
}

// Phones: a ball rolls along a line as you swipe through the pictures
const strip = document.querySelector('.stills');
if (strip) {
    const line = document.createElement('div');
    line.className = 'strip-line';
    line.innerHTML = '<i class="ball"></i>';
    strip.after(line);
    const roll = () => {
        const length = strip.scrollWidth - strip.clientWidth;
        const done = length > 0 ? Math.min(Math.max(strip.scrollLeft / length, 0), 1) : 0;
        line.firstChild.style.transform = `translate(${done * line.clientWidth}px, 1px)`;
    };
    strip.addEventListener('scroll', roll, { passive: true });
    window.addEventListener('resize', roll);
    roll();
}
