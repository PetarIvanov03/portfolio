// Weather was at ivanovp.site until January 2027 and is still installed on phones with that address. Nothing here can be
// installed, so a page that opens as an app is an old Weather icon: it always goes on to the new address. A browser that
// only has the saved place goes there once. The place travels after the #, which no server sees.
(() => {
  if (location.hostname !== 'ivanovp.site') return
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
  let place = null
  try {
    place = localStorage.getItem('weatherLastLocation')
    if (!installed) localStorage.removeItem('weatherLastLocation')
  } catch { /* storage is closed: goes on without a place */ }
  if (installed || place) location.replace(`https://weather.ivanovp.site/${place ? `#moved=${encodeURIComponent(place)}` : ''}`)
})()
