// The map in play (docs/LICKS_MAPS.md). One map at a time: `useMap` installs a map's data IN PLACE into these objects, so every
// module that read a reference at import (the bots' ROOMS, THE LICK's VANS, the duel's ends, the walk map's lot ...) sees the
// new map without a change of its own. No imports: anything may read it (src/world/map.js loads a map and calls useMap).
export const active = {
  name: null, title: '', kind: null,
  lot: { x: [0, 0], z: [0, 0], top: 7, bottom: -1 },   // the playable lot (m), and where a walk map looks for floors (top down to bottom)
  edge: { y: [-0.5, 3.5], thick: 0.5 },    // the lot's edge walls: from / to (m), how thick
  edgeWalls: [],                           // those walls as boxes { x0, x1, y0, y1, z0, z1 } (walked into, shot at, drawn)
  doors: [],                               // the outside doors' leaves: { id, item, kind: 'swing' | 'rollup', inward: [x, z] }
  rooms: [],                               // { name, floor, box: [[x0, z0], [x1, z1]], boxes?, outside?, tint?, level? }
  vans: [],                                // THE LICK's van spots: { id, x, z, hx, hz, h, house: -1 | 1 }
  vansByMode: {},                          // a mode's moves of them: { '1v1': { yard: { z } } } (src/lick/tuning.js vansFor)
  loot: null,                              // THE LICK's loot zones: null (anywhere in the house) or [{ x, y, z, hx, hz }]
  lootSpots: null,                         // THE LICK's set loot spots [{ x, y (the top it stands on), z, room, on }], or null (any)
  safes: [],                               // THE SAFE's four spots [{ room, x, y, z, yaw, stand: [x, z] }] (docs/LICKS_LICK.md)
  spawn: { x: 0, y: 0, z: 0, yaw: 0 },     // the sandbox's start
  dummies: [],                             // the sandbox's practice dummies { id, x, z, yaw, crouch }
  duelEnds: { east: [], west: [] },        // the duel's two ends: spots { x, y, z, yaw }
  navSeed: { x: 0, y: 0, z: 0 },           // a spot inside the house the walk map floods from
  levels: [],                              // the floors, for tools: { name, y (its floor), below (look for a floor under this), min }
  lights: [], labels: [], markers: {},     // lights (data for later), the floor labels (graybox), the hand-set markers
  bagRooms: [],                            // the rooms the bots patrol more (src/bots/tuning.js SMART.bag)
};

const fill = (to, from) => { to.length = 0; to.push(...(from || [])); return to; };

// install a map's data (a parsed map.json, plus what an importer adds); returns `active`
export function useMap(m) {
  Object.assign(active, { name: m.name, title: m.title || m.name, kind: m.kind, loot: m.loot || null, lootSpots: m.lootSpots || null,
    markers: m.markers || {}, lickVans: m.lickVans || null, vansByMode: m.vansByMode || {}, textures: m.textures || 'textures/', audit: m.audit || null, dressing: m.dressing || null });
  Object.assign(active.lot, { top: 7, bottom: -1 }, m.lot);
  Object.assign(active.edge, { y: [-0.5, 3.5], thick: 0.5 }, m.edge);
  const [x0, x1] = active.lot.x, [z0, z1] = active.lot.z, T = active.edge.thick, [Y0, Y1] = active.edge.y;
  fill(active.edgeWalls, [
    { x0: x0 - T, x1: x1 + T, y0: Y0, y1: Y1, z0: z0 - T, z1: z0 },
    { x0: x0 - T, x1: x1 + T, y0: Y0, y1: Y1, z0: z1, z1: z1 + T },
    { x0: x0 - T, x1: x0, y0: Y0, y1: Y1, z0, z1 },
    { x0: x1, x1: x1 + T, y0: Y0, y1: Y1, z0, z1 },
  ]);
  for (const k of ['doors', 'rooms', 'vans', 'dummies', 'levels', 'lights', 'labels', 'bagRooms', 'safes']) fill(active[k], m[k]);
  Object.assign(active.spawn, { x: 0, y: 0, z: 0, yaw: 0 }, m.spawn);
  fill(active.duelEnds.east, m.duelEnds?.east); fill(active.duelEnds.west, m.duelEnds?.west);
  Object.assign(active.navSeed, { y: 0.5 }, m.navSeed);
  return active;
}
