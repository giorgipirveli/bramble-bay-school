(() => {
  const bell = document.getElementById('bell'), channel = document.getElementById('waterway');
  const note = document.getElementById('signal-note');
  let east = false;
  bell.addEventListener('click', () => {
    const destination = east ? 'west' : 'east';
    east = !east;
    channel.classList.toggle('east',east);
    note.textContent = 'Under way for the ' + destination + ' pier. Follow the ferry across the water.';
    bell.disabled = true;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      note.textContent = 'Docked at the ' + destination + ' pier. Ring for the return trip or load a cargo of your own.';
      bell.disabled = false;
    },reduced?0:2400);
  });
})();
