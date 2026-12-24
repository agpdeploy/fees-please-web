// Plays a guide's video on the page. The YouTube player only loads once it's tapped;
// without JavaScript the link opens YouTube instead.
document.querySelectorAll('.guide-video > a').forEach(link => {
    link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        const box = link.parentElement;
        const player = document.createElement('iframe');
        player.src = `https://www.youtube-nocookie.com/embed/${box.dataset.video}?autoplay=1&playsinline=1&rel=0`;
        player.title = box.dataset.title;
        player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        player.referrerPolicy = 'strict-origin-when-cross-origin';
        player.allowFullscreen = true;
        link.replaceWith(player);
        player.focus();
    });
});
