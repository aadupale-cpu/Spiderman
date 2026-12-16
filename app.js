document.getElementById('actionBtn')?.addEventListener('click', () => {
  const el = document.getElementById('status');
  if (el) el.textContent = 'Interactive JS wired at ' + new Date().toLocaleTimeString();
});
