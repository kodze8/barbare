// Swaps the cover picture for the YouTube player when it is clicked
const videoBox = document.getElementById('video-container');

videoBox.addEventListener('click', () => {
    const player = document.createElement('iframe');
    player.className = 'responsive-video';
    player.src = `https://www.youtube.com/embed/${videoBox.dataset.video}?autoplay=1`;
    player.title = document.title;
    player.allow = 'autoplay; encrypted-media; fullscreen';
    player.allowFullscreen = true;
    videoBox.querySelector('.play-button').remove();
    videoBox.append(player);
}, { once: true });
