// The acts a player's state can carry (a full-body one-off: the door kick), with their timing for the simulation: how long
// the act lasts and when its moment comes (the kick's foot on the door). From the baked clip (src/body/hitPoses.js), so the
// simulation needs no body data. Pure.
import HIT from './hitPoses.js';

export const ACTS = Object.fromEntries(Object.entries(HIT.acts).map(([k, a]) => [k, { duration: a.duration, contact: a.contact }]));
