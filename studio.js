const people = document.querySelectorAll('.people button')
const caption = document.querySelector('figcaption')
people.forEach(button => button.addEventListener('click', () => {
  people.forEach(item => item.setAttribute('aria-pressed', String(item === button)))
  caption.textContent = button.dataset.note
}))
if ('IntersectionObserver' in window) {
  const view = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('arrived')
      view.unobserve(entry.target)
    }
  }, { threshold: 0.12 })
  document.querySelectorAll('.project,section h2,.stats,details').forEach(el => view.observe(el))
}

// Routes follow the artwork in its original 1536 × 1024 coordinate system.
const studio = document.querySelector('.studio')
const surface = document.createElement('canvas')
surface.className = 'signals'
surface.width = 1536
surface.height = 1024
surface.setAttribute('aria-hidden', 'true')
studio.querySelector('img').after(surface)
const ink = surface.getContext('2d')
const routes = [
  'M322 205 L400 254 L421 226 L461 217 L479 253 L587 300 L659 278 L675 311',
  'M912 60 L894 72 L872 102 L831 142 L825 203 L816 266 L816 280',
  'M1295 160 L1358 215 L1349 226 L1282 269 L1242 251 L1183 264 L1102 277 L1098 291',
  'M194 242 L322 205 L400 254 L378 298 L453 363 L475 418'
].map(d => {
  const path = document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d', d)
  const length = path.getTotalLength()
  return Array.from({length: 241}, (_, i) => path.getPointAtLength(length * i / 240))
})
const pause = document.createElement('button')
pause.className = 'signal-toggle'
studio.append(pause)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let visible = true, paused = false, frame, lastTime, elapsed = 0, selected = 1
const starts = [-3700, -900, -6500, -5200]
function glow(point, size, alpha) {
  const {x,y} = point
  ink.globalAlpha = alpha
  ink.beginPath()
  ink.arc(x,y,size,0,Math.PI*2)
  ink.fill()
}
function render(time) {
  if (lastTime != null) elapsed += Math.min(80, time - lastTime)
  lastTime = time
  ink.clearRect(0,0,1536,1024)
  routes.forEach((route,i) => {
    const age = (elapsed - starts[i]) % 8400
    if (age > 4400) return
    const light = (i === selected ? 1 : .65) * Math.min(1,age/380,(4400-age)/850)
    const head = Math.floor(240 * Math.min(1,age/3500))
    ink.fillStyle = '#6effeb'
    for (let j = Math.min(head,32); j > 0; j--) {
      glow(route[head-j],2,light * (1-j/32)**2 * .64)
    }
    const p = route[head]
    glow(p,15,light*.08)
    glow(p,8,light*.26)
    ink.fillStyle = '#e2fffc'
    glow(p,4.2,light)
    if (age > 3500) {
      const t = (age-3500)/900
      ink.strokeStyle = '#8affeb'
      ink.lineWidth = 2
      ink.globalAlpha = light * (1-t) * .75
      ink.beginPath()
      ink.arc(p.x,p.y,5+26*t,0,Math.PI*2)
      ink.stroke()
    }
  })
  frame = requestAnimationFrame(render)
}
function playback() {
  cancelAnimationFrame(frame)
  lastTime = null
  pause.hidden = reduced.matches
  surface.hidden = reduced.matches || paused
  pause.textContent = paused ? '▶' : 'Ⅱ'
  pause.title = document.documentElement.lang === 'de' ? (paused ? 'Animation starten' : 'Animation anhalten') : paused ? 'Play network motion' : 'Pause network motion'
  pause.setAttribute('aria-label',pause.title)
  if (visible && !surface.hidden && !document.hidden) frame = requestAnimationFrame(render)
}
people.forEach((button,i) => button.addEventListener('click', () => {
  selected = i
  starts[i] = elapsed
}))
pause.onclick = () => { paused = !paused; playback() }
reduced.addEventListener('change',playback)
document.addEventListener('visibilitychange',playback)
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    playback()
  }).observe(studio)
}
playback()
