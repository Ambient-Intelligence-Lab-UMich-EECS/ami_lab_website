// Show a single play button over each poster. Once started, let the browser
// provide scrubbing, keyboard controls, picture-in-picture and fullscreen.
const videos = document.querySelectorAll('.project-screen video');
for (const video of videos) {
  const button = video.nextElementSibling;
  button.hidden = false;
  video.controls = false;
  button.addEventListener('click', () => {
    video.controls = true;
    button.hidden = true;
    video.focus();
    video.play().catch(() => { button.hidden = false; });
  });
  video.addEventListener('play', () => {
    for (const other of videos) {
      if (other !== video) other.pause();
    }
  });
}
