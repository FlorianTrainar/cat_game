import { Container, Matrix, Sprite, Texture } from 'pixi.js'
import { decodeSvg } from './decodedSvgCache'
import { createCatArtwork } from '@/characters/catArtwork'

const ns = 'http://www.w3.org/2000/svg'

export function svgMatrix(transform) {
  const element = document.createElementNS(ns, 'g')
  element.setAttribute('transform', transform || '')
  const matrix = element.transform.baseVal.consolidate()?.matrix
  return matrix
    ? new Matrix(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f)
    : new Matrix()
}

// A scene owns its textures. Identical shapes/colours (including clones) share them.
export function createTexturePool() {
  const pending = new Map()
  let disposed = false
  return {
    async get(markup, box) {
      if (!pending.has(markup)) {
        pending.set(
          markup,
          (async () => {
            const image = await decodeSvg(markup)
            // Texture ownership stays local even when decoded images are shared.
            const texture = Texture.from(image, true)
            texture.source.autoGenerateMipmaps = true
            texture.source.style.scaleMode = 'linear'
            if (disposed) {
              texture.destroy(true)
              throw new Error('Scène fermée')
            }
            return { texture, box }
          })(),
        )
      }
      return pending.get(markup)
    },
    dispose() {
      disposed = true
      for (const promise of pending.values())
        promise
          .then(({ texture }) => {
            if (!texture.destroyed) texture.destroy(true)
          })
          .catch(() => {})
      pending.clear()
    },
  }
}

export async function loadPixiParts(cat, pool) {
  const prefix = `pixi-${cat.id}`
  const artwork = createCatArtwork(prefix)
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('width', '850')
  svg.setAttribute('height', '1157')
  svg.style.cssText = `position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none;--cat-fur:${cat.furColor};--cat-inner-ear:${cat.innerEarColor};--cat-eyes:${cat.eyeColor}`
  svg.innerHTML = `<defs>${artwork.definitions}</defs>`
  document.body.append(svg)
  const nodes = new Map([...svg.querySelectorAll('[id]')].map((node) => [node.id, node]))
  const eyes = { open: [], closed: [], pupils: [] }

  async function build(element) {
    const group = new Container()
    group.eventMode = 'none'
    group.setFromMatrix(svgMatrix(element.getAttribute('transform')))
    const state = element.getAttribute('data-cat-eyes')
    if (state) {
      eyes[state].push(group)
      group.visible = state === 'open'
    }
    if (element.hasAttribute('data-cat-pupil')) eyes.pupils.push(group)
    const tag = element.localName
    if (tag === 'use') {
      const href =
        element.getAttribute('href') ||
        element.getAttributeNS('http://www.w3.org/1999/xlink', 'href')
      const target = nodes.get(href?.slice(1))
      if (!target) throw new Error(`Référence SVG introuvable : ${href}`)
      const child = await build(target)
      child.position.x += Number(element.getAttribute('x') || 0)
      child.position.y += Number(element.getAttribute('y') || 0)
      group.addChild(child)
    } else if (['g', 'defs'].includes(tag)) {
      const children = await Promise.all([...element.children].map(build))
      if (children.length) group.addChild(...children)
    } else if (['path', 'ellipse', 'circle', 'rect', 'polygon', 'polyline', 'line'].includes(tag)) {
      const bounds = element.getBBox()
      const style = getComputedStyle(element)
      const padding = Number.parseFloat(style.strokeWidth || 0) * 2 + 2
      const box = {
        x: bounds.x - padding,
        y: bounds.y - padding,
        width: bounds.width + padding * 2,
        height: bounds.height + padding * 2,
      }
      const shape = element.cloneNode(true)
      shape.removeAttribute('transform')
      shape.removeAttribute('id')
      shape.removeAttribute('style')
      for (const name of [
        'fill',
        'fill-opacity',
        'stroke',
        'stroke-width',
        'stroke-opacity',
        'stroke-linecap',
        'stroke-linejoin',
        'stroke-miterlimit',
        'stroke-dasharray',
        'fill-rule',
        'opacity',
        'paint-order',
      ])
        shape.setAttribute(name, style.getPropertyValue(name))
      const markup = `<svg xmlns="${ns}" width="${Math.ceil(box.width)}" height="${Math.ceil(box.height)}" viewBox="${box.x} ${box.y} ${box.width} ${box.height}">${new XMLSerializer().serializeToString(shape)}</svg>`
      const { texture } = await pool.get(markup, box)
      const sprite = new Sprite(texture)
      sprite.position.set(box.x, box.y)
      sprite.width = box.width
      sprite.height = box.height
      group.addChild(sprite)
    }
    return group
  }

  try {
    const parts = {}
    for (const name of ['head', 'seated', 'belly', 'tail', 'leg', 'foot']) {
      parts[name] = () => build(nodes.get(`${prefix}-part-${name}`))
    }
    // Build while the measuring SVG is attached, then release all source DOM nodes.
    const result = { ...artwork, eyes }
    result.head = await parts.head()
    if (cat.animation === 'stand') result.seated = await parts.seated()
    else {
      result.belly = await parts.belly()
      result.tail = await parts.tail()
      const count = cat.animation === 'walk' ? 4 : 1
      result.legs = []
      result.feet = []
      for (let i = 0; i < count; i++) {
        result.legs.push(await parts.leg())
        result.feet.push(await parts.foot())
      }
    }
    return result
  } finally {
    svg.remove()
  }
}
