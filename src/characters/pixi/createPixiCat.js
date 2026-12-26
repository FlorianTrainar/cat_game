import { Container } from 'pixi.js'
import { walkingPaws, walkingJoints, walkingTail, lyingPose } from '@/characters/catAnimations'
import { catGazeDirections } from '@/characters/catGaze'
import { loadPixiParts, svgMatrix } from './svgParts'

function placed(transform, ...children) {
  const container = new Container()
  container.setFromMatrix(svgMatrix(transform))
  if (children.length) container.addChild(...children)
  return container
}

export async function createPixiCat(cat, pool, random = Math.random) {
  const art = await loadPixiParts(cat, pool)
  const root = new Container()
  root.eventMode = 'none'
  const legs = []
  let tailMotion
  let bodyFacing
  if (cat.animation === 'stand') root.addChild(art.seated)
  else if (cat.animation === 'lying') {
    root.addChild(
      placed(
        lyingPose.body,
        art.belly,
        placed(lyingPose.leg, art.legs[0], placed(lyingPose.foot, art.feet[0])),
        placed(lyingPose.tail, art.tail),
      ),
    )
  } else {
    const body = placed(art.sideTransform)
    const paws = walkingPaws.map((paw, index) => {
      const swing = new Container()
      const footMotion = new Container()
      footMotion.addChild(
        placed(`translate(${-walkingJoints.ankle.x} ${-walkingJoints.ankle.y})`, art.feet[index]),
      )
      swing.addChild(
        placed(`translate(${-walkingJoints.hip.x} ${-walkingJoints.hip.y})`, art.legs[index]),
        placed(
          `translate(${walkingJoints.ankle.x - walkingJoints.hip.x} ${walkingJoints.ankle.y - walkingJoints.hip.y})`,
          footMotion,
        ),
      )
      const attachment = placed(`translate(${paw.x} ${paw.y}) scale(${paw.scale})`, swing)
      attachment.alpha = paw.layer === 'back' ? 0.75 : 1
      legs.push({ swing, footMotion, phase: paw.phase })
      return { attachment, layer: paw.layer }
    })
    body.addChild(
      ...paws.filter((paw) => paw.layer === 'back').map((paw) => paw.attachment),
      art.belly,
      ...paws.filter((paw) => paw.layer === 'front').map((paw) => paw.attachment),
    )
    tailMotion = new Container()
    tailMotion.addChild(
      placed(`translate(${-walkingTail.x} ${-walkingTail.y}) ${art.tailTransform}`, art.tail),
    )
    body.addChild(placed(`translate(${walkingTail.x} ${walkingTail.y})`, tailMotion))
    bodyFacing = new Container()
    bodyFacing.addChild(body)
    root.addChild(bodyFacing)
  }
  const head = new Container()
  head.addChild(art.head)
  // Match SVG's fill-box/bottom pivot without moving the base artwork.
  const bounds = head.getLocalBounds()
  const pivot = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height }
  head.pivot.set(pivot.x, pivot.y)
  head.position.set(pivot.x, pivot.y)
  root.addChild(head)

  let elapsed = 0
  let blinkAt = 3 + random() * 3
  let blinkEnd = -1
  let gazeAt = 1.2 + random() * 2.4
  let gazeStart = 0
  let from = { x: 0, y: 0 }
  let to = { x: 0, y: 0, key: 'center' }
  let current = { x: 0, y: 0 }
  const degrees = Math.PI / 180

  function update(seconds, reducedMotion = false) {
    if (!reducedMotion) elapsed += seconds
    const animationTime = elapsed + Math.max(0, cat.animationOffset || 0)
    const breath = reducedMotion
      ? 0
      : (1 - Math.cos(((animationTime * cat.speed) / 4 + 0.1) * Math.PI * 2)) / 2
    head.position.y = pivot.y - bounds.height * 0.006 * breath
    head.rotation = reducedMotion ? 0 : (-0.3 + 0.6 * breath) * degrees
    for (const leg of legs) {
      const angle = reducedMotion
        ? 0
        : -18 * Math.cos((animationTime * cat.speed - leg.phase) * Math.PI * 2) * degrees
      leg.swing.rotation = angle
      leg.footMotion.rotation = -angle
    }
    if (tailMotion)
      tailMotion.rotation = reducedMotion
        ? 0
        : -walkingTail.amplitude *
          Math.cos(((animationTime * cat.speed) / walkingTail.duration) * Math.PI * 2) *
          degrees
    if (!reducedMotion && elapsed >= blinkAt) {
      blinkEnd = elapsed + 0.14
      blinkAt = blinkEnd + 3 + random() * 3
    }
    const closed = !reducedMotion && elapsed < blinkEnd
    for (const eye of art.eyes.open) eye.visible = !closed
    for (const eye of art.eyes.closed) eye.visible = closed
    if (!reducedMotion && elapsed >= gazeAt) {
      from = { ...current }
      const choices = catGazeDirections.filter((direction) => direction.key !== to.key)
      to = choices[Math.floor(random() * choices.length)]
      gazeStart = elapsed
      gazeAt = elapsed + 1.2 + random() * 2.4
    }
    const progress = reducedMotion ? 1 : Math.min(1, (elapsed - gazeStart) / 0.14)
    const eased = 1 - (1 - progress) ** 3
    current = { x: from.x + (to.x - from.x) * eased, y: from.y + (to.y - from.y) * eased }
    for (const pupil of art.eyes.pupils) pupil.position.set(-current.x, current.y)
  }
  update(0)
  function setFacingLeft(facingLeft) {
    if (!bodyFacing) return
    bodyFacing.scale.x = facingLeft ? -1 : 1
    bodyFacing.position.x = facingLeft ? 850 : 0
  }
  return { root, update, setFacingLeft }
}
