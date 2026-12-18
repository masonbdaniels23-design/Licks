// Cover materials (docs/LICKS_COVER.md): every collider carries one; the material alone decides what a round does.
// kept: the share of damage a round keeps through one layer, per gun class (pistol / revolver / draco / shotgun: buckshot keeps the least); layer: whether it counts
// toward the two-layer limit. Bullets come later; walking ignores the material.
export const COVERS = ['SOLID', 'WALL', 'WOOD', 'SOFT', 'SEE-THROUGH', 'GLASS', 'HEDGE'];

export const COVER = {
  SOLID: { kept: { pistol: 0, revolver: 0, draco: 0, shotgun: 0 }, layer: false, passes: false },
  // inside walls (drywall) stop rounds like the outside walls (the owner, 12-18: was kept 0.4 / 0.5 / 0.7, a layer). WALL stays
  // its own name for the plaster puffs, the holes' colour and the sound; for a round it is SOLID.
  WALL: { kept: { pistol: 0, revolver: 0, draco: 0, shotgun: 0 }, layer: false, passes: false },
  WOOD: { kept: { pistol: 0.5, revolver: 0.6, draco: 0.8, shotgun: 0.35 }, layer: true, passes: true },
  SOFT: { kept: { pistol: 0.8, revolver: 0.85, draco: 0.9, shotgun: 0.6 }, layer: true, passes: true },
  'SEE-THROUGH': { kept: { pistol: 1, revolver: 1, draco: 1, shotgun: 1 }, layer: false, passes: true },
  GLASS: { kept: { pistol: 1, revolver: 1, draco: 1, shotgun: 1 }, layer: false, passes: true, breaks: true },
  // a tall hedge or a low one (THE FOREST MANSION's grounds, 12-18): rounds pass weakened, sight doesn't (the bots' clearLine sees
  // through GLASS and SEE-THROUGH only). PROPOSED (the planning session): 60% kept, a layer
  HEDGE: { kept: { pistol: 0.6, revolver: 0.6, draco: 0.6, shotgun: 0.45 }, layer: true, passes: true },
};
export const MAX_LAYERS = 2;
// does this cover stop a round dead? (SOLID and, since 12-18, WALL)
export const stopsRound = cover => !COVER[cover]?.passes;
