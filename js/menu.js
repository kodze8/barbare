// The phone menu, on every page that has the navigation bar
const menuButton = document.getElementById('menu-toggle');

function menuIsOpen() {
    return document.body.classList.contains('menu-open');
}
function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    menuButton.setAttribute('aria-expanded', open);
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.querySelectorAll('main, footer').forEach((part) => { part.inert = open; });
}
menuButton.addEventListener('click', () => setMenu(!menuIsOpen()));
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuIsOpen()) setMenu(false);
});
matchMedia('(min-width: 801px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
// Coming back with the Back button: start with the menu closed
window.addEventListener('pageshow', (e) => {
    if (e.persisted) setMenu(false);
});

// Phones: the bar slides away while scrolling down and comes back going up
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const now = Math.max(0, window.scrollY);
    if (Math.abs(now - lastScroll) < 6) return;
    document.body.classList.toggle('nav-away', now > lastScroll && now > 120 && !menuIsOpen());
    lastScroll = now;
}, { passive: true });

// Old links ending in .html still work; show the short address instead
if (/\.html$/.test(location.pathname)) {
    history.replaceState(history.state, '', location.pathname.replace(/(index)?\.html$/, '') + location.search + location.hash);
}
