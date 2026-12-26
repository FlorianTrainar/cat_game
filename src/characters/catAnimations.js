export const catAnimations = ['stand', 'walk', 'lying']

// Coordinates are in the side_view body's local coordinate system.
// Each leg has its own attachment, scale, and phase in the walking cycle.
export const walkingPaws = [
  { key: 'rear-far', layer: 'back', x: 275, y: 815, scale: 0.9, phase: -0.5 },
  { key: 'front-far', layer: 'back', x: 465, y: 815, scale: 0.9, phase: 0 },
  { key: 'rear-near', layer: 'front', x: 225, y: 825, scale: 1, phase: 0 },
  { key: 'front-near', layer: 'front', x: 445, y: 825, scale: 1, phase: -0.5 },
]

// Attachment points in the source paw's coordinates: hip and ankle.
export const walkingJoints = {
  hip: { x: 430, y: 858 },
  ankle: { x: 470, y: 965 },
}

// Tail base in the side_view body's coordinate system, after its SVG transform.
export const walkingTail = { x: 197, y: 767, amplitude: 5, duration: 2 }

// Pose measured from the side_lay reference in Inkscape. Only placement changes;
// all rendered geometry comes from side_view. The head keeps its common origin.
export const lyingPose = {
  body: 'matrix(0.94154568,0,0,0.81622142,-27.952879,100.15213)',
  leg: 'translate(43.785565,-12.999381) rotate(-76.408602,436.47826,895.44576)',
  foot: 'rotate(69.833487,463.32011,954.80282)',
  // The reference tail path differs only by this local translation.
  tail: 'matrix(0.39654806,0.93950429,-0.65465886,0.36241699,723.52588,-49.985017) translate(20.77287,-13.6954)',
}
