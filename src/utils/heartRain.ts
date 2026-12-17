/**
 * Hearts fall from the top of the screen to the bottom, then remove themselves.
 * Plain DOM + Web Animations API, so it works from any component or hook.
 */

const COLORS = ['#ff4d6d', '#ff758f', '#ff0a54', '#f72585', '#ff85a1', '#1DB954']

export function heartRain(count = 28) {
  if (typeof document === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

  const layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:9999'
  document.body.appendChild(layer)

  const height = window.innerHeight
  let remaining = count

  for (let i = 0; i < count; i++) {
    const heart = document.createElement('span')
    const size = 16 + Math.random() * 26
    heart.textContent = '♥'
    heart.style.cssText = `position:absolute;top:-60px;left:${Math.random() * 100}%;font-size:${size}px;line-height:1;color:${COLORS[i % COLORS.length]};text-shadow:0 2px 8px rgba(255,77,109,.45)`
    layer.appendChild(heart)

    const drift = (Math.random() - 0.5) * 120
    const spin = (Math.random() - 0.5) * 80
    const anim = heart.animate(
      [
        { transform: 'translate(0,0) rotate(0deg) scale(.6)', opacity: 0 },
        { opacity: 1, offset: 0.1 },
        { transform: `translate(${drift}px,${height * 0.5}px) rotate(${spin / 2}deg) scale(1)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${drift * 1.5}px,${height + 80}px) rotate(${spin}deg) scale(1)`, opacity: 0 },
      ],
      { duration: 1800 + Math.random() * 1600, delay: Math.random() * 900, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' },
    )
    anim.onfinish = () => { if (--remaining === 0) layer.remove() }
  }
}
