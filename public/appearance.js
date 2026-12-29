// Runs before the page paints, so a dark page never flashes white.
// A choice made with the switch wins. Until then the page follows the device.
(function () {
  var theme
  try {
    theme = localStorage.getItem('directory:theme')
  } catch {
    // Storage can be blocked. The device setting still works.
  }
  if (theme !== 'dark' && theme !== 'light') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  document.documentElement.dataset.theme = theme
})()
