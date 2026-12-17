// Cover materials (docs/LICKS_COVER.md): every collider carries one; the material alone decides what a round does.
// kept: the share of damage a round keeps through one layer, per gun class (pistol / revolver / draco); layer: whether it counts
// toward the two-layer limit. Bullets come later; walking ignores the material.
export const COVERS = ['SOLID', 'WALL', 'WOOD', 'SOFT', 'SEE-THROUGH', 'GLASS'];

export const COVER = {
  SOLID: { kept: { pistol: 0, revolver: 0, draco: 0 }, layer: false, passes: false },
  WALL: { kept: { pistol: 0.4, revolver: 0.5, draco: 0.7 }, layer: true, passes: true },
  WOOD: { kept: { pistol: 0.5, revolver: 0.6, draco: 0.8 }, layer: true, passes: true },
  SOFT: { kept: { pistol: 0.8, revolver: 0.85, draco: 0.9 }, layer: true, passes: true },
  'SEE-THROUGH': { kept: { pistol: 1, revolver: 1, draco: 1 }, layer: false, passes: true },
  GLASS: { kept: { pistol: 1, revolver: 1, draco: 1 }, layer: false, passes: true, breaks: true },
};
export const MAX_LAYERS = 2;
