const fishLink = document.getElementById('fish-link');
const SWIM_TIME = 1000; // same as the animation in home.css

fishLink.addEventListener('click', (e) => {
    // Let "open in new tab" and similar work normally
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (document.body.classList.contains('leaving')) return;

    document.body.classList.add('leaving');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => { location.href = fishLink.href; }, calm ? 0 : SWIM_TIME);
});

// Coming back with the Back button: put the fish and title back in place
window.addEventListener('pageshow', () => document.body.classList.remove('leaving'));
