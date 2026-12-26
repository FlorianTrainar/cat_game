import source from '@/assets/img/cat-character.svg?raw'

const svgNamespace = 'http://www.w3.org/2000/svg'
const inkscapeNamespace = 'http://www.inkscape.org/namespaces/inkscape'
let artwork

// Read the local artwork once, rather than looking up its parts during animation.
function readArtwork() {
  // Apply colour variables before CSSOM edits normalize hex colours into rgb().
  const coloredSource = source
    .replaceAll('#ff9955', 'var(--cat-fur, #ff9955)')
    .replaceAll('#ffaaaa', 'var(--cat-inner-ear, #ffaaaa)')
    .replaceAll('#6fddc4', 'var(--cat-eyes, #6fddc4)')
  const document = new DOMParser().parseFromString(coloredSource, 'image/svg+xml')
  const elements = [...document.getElementsByTagNameNS(svgNamespace, '*')]
  const find = (label, parent = document) => {
    const group = elements.find(
      (element) =>
        element.getAttributeNS(inkscapeNamespace, 'label') === label && parent.contains(element),
    )
    if (!group) throw new Error(`Partie du chat introuvable : ${label}`)
    return group
  }
  const side = find('side_view')
  const sidePaw = find('paw_side_stand', side)
  const parts = {
    head: find('head'),
    seated: find('front_view'),
    belly: find('belly', side),
    tail: find('tail', side),
    leg: find('leg', sidePaw),
    foot: find('paw', sidePaw),
  }
  const definitions = Object.entries(parts)
    .map(([name, element]) => {
      const clone = element.cloneNode(true)
      // Visibility in Inkscape selects a preview, not the available runtime parts.
      for (const node of [clone, ...clone.querySelectorAll('*')]) {
        for (const attribute of [...node.attributes]) {
          if (attribute.namespaceURI && attribute.namespaceURI !== 'http://www.w3.org/1999/xlink') {
            node.removeAttributeNode(attribute)
          }
        }
        node.style?.removeProperty('display')
      }
      if (name === 'tail') clone.removeAttribute('transform')
      if (name === 'head') {
        const eyes = [...clone.querySelectorAll('g')].find(
          (node) => node.id === find('eyes', parts.head).id,
        )
        // Center the pupil from its geometry, rather than the editor's down-right pose.
        const sourcePupil = find('pupil', parts.head)
        const pupil = [...clone.querySelectorAll('g')].find((node) => node.id === sourcePupil.id)
        const openEye = sourcePupil.parentElement
        const globe = [...openEye.children].find(
          (node) => node.getAttributeNS(inkscapeNamespace, 'label') === 'globe-color',
        )
        const iris = sourcePupil.querySelector('ellipse')
        const centerX = Number(globe.getAttribute('cx')) - Number(iris.getAttribute('cx'))
        const centerY = Number(globe.getAttribute('cy')) - Number(iris.getAttribute('cy'))
        const centered = document.createElementNS(svgNamespace, 'g')
        centered.setAttribute('transform', `translate(${centerX} ${centerY})`)
        pupil.replaceWith(centered)
        centered.append(pupil)
        pupil.removeAttribute('transform')
        // Both eyes share a horizontally mirrored source: invert local X so that
        // positive gaze X means right on screen for both the original and its clone.
        pupil.setAttribute('data-cat-pupil', '')
        pupil.style.transform =
          'translate(calc(-1 * var(--cat-look-x, 0px)), var(--cat-look-y, 0px))'
        pupil.style.transition = 'transform var(--cat-look-duration, 140ms) ease-out'
        // Wrap visible instances without hiding the referenced source itself:
        // a clone can still resolve a source located inside a hidden wrapper.
        for (const eye of [...eyes.children]) {
          const original = document.getElementById(eye.id)
          const label = original?.getAttributeNS(inkscapeNamespace, 'label')
          if (label !== 'neutral' && label !== 'closed') continue
          const state = document.createElementNS(svgNamespace, 'g')
          const eyeState = label === 'closed' ? 'closed' : 'open'
          state.setAttribute('data-cat-eyes', eyeState)
          state.style.display = `var(--cat-eye-${eyeState}, ${eyeState === 'closed' ? 'none' : 'inline'})`
          eye.replaceWith(state)
          state.append(eye)
        }
      }
      const wrapper = document.createElementNS(svgNamespace, 'g')
      wrapper.id = `part-${name}`
      wrapper.append(clone)
      return new XMLSerializer().serializeToString(wrapper)
    })
    .join('')

  return {
    definitions,
    sideTransform: side.getAttribute('transform'),
    tailTransform: parts.tail.getAttribute('transform'),
  }
}

export function createCatArtwork(prefix) {
  artwork ??= readArtwork()
  // IDs and clone references belong to this cat, even when many cats share a page.
  const definitions = artwork.definitions
    .replace(/\bid="([^"]+)"/g, (_, id) => `id="${prefix}-${id}"`)
    .replace(/((?:xlink:)?href=")#([^"]+)/g, (_, attribute, id) => `${attribute}#${prefix}-${id}`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}-${id})`)
  return { definitions, sideTransform: artwork.sideTransform, tailTransform: artwork.tailTransform }
}
