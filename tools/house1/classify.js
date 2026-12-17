// What each House 1 piece is for collision: whether it gets colliders, how they're fitted, and its cover material
// (docs/LICKS_COVER.md: SOLID / WALL / WOOD / SOFT / SEE-THROUGH / GLASS). One material per piece; glass triangles inside a
// piece become GLASS boxes of their own. Rules by the Synty mesh name; the first match wins.

// The outside doors' leaves (layout.json item indices): drawn and collided as moving pieces (src/world/doors.js).
export const MOVING = new Set([433, 390, 428, 364]);  // front, back, garage side, roll-up

const COVER = [
  [/Window_Glass|_Glass$|Mirror_0\d_Glass/, 'GLASS'],
  [/Env_(Bush|Grass|Flower|Plant|Garden_|Tree_Leaves)|PotPlant|Plant_|Flowers|LampStanding|Lamp_0|CeilingLight|Curtain/, 'SEE-THROUGH'],
  [/InteriorWall|InternalWall|Stairs_WallGap/, 'WALL'],
  [/Couch|Bed_|Cushion|Rug|Laundry(Bin|Box)|Clothes|CardboardBox|TrashBag|Pool_Float|Blinds|FloorMat|Hedge/, 'SOFT'],
  [/Fridge|Oven|Washer|Laundry_Washer|Bath_|Safe|Workbench|ToolCabinet|Toilet|Sink|Barbeque|Heater|Microwave|Veh_|Chimney|Pool_Above|Shower_0\d$|Concrete|Wheelbarrow|Streetlamp|StreetSign|Sign_Stop|RubbishBin|Barrel|Compost|Hoop|SandBucket/, 'SOLID'],
  [/SM_Bld_House_(ExteriorWall|Interior_Floor|Interior_Ceiling|Interior_GarageCeiling|Garage_Floor|Interior_Stairs_0|Interior_Stairs_Ceiling|Wall_GarageDoor)/, 'SOLID'],
  [/SM_Env_(Sidewalk|Driveway|Path|DirtPatch|Grass_Patch|Grass_Edge)|Shop_Concrete/, 'SOLID'],
  [/Door|Gate|Fence|Rail|Deck|Table|Desk|Dresser|Bookshelf|Cabinet|Shelf|Wardrobe|Counter|Chair|Stool|Arcade|TV|Doghouse|GardenShed|Window|Shutters|Cart|Tree|Swing|Sandpit|Gardenbox|LetterBox|Television|WashingLine|ToolBoard|WorkShelf|Kitchen_|Art_Standing/, 'WOOD'],
];
export function coverOf(name) {
  for (const [rx, cover] of COVER) if (rx.test(name)) return cover;
  return /^SM_Bld_/.test(name) ? 'SOLID' : 'WOOD';
}

// 'none': no collider (clutter, foliage you walk through, roofs out of reach, things on walls);
// 'slab': a thin wall-like piece, fitted in its own plane so door and window openings stay open;
// 'trunk': a tree: a post at its trunk only;
// 'columns': everything else, fitted as columns over a grid (stairs become steps, a sofa its seat and back).
const NONE = /^SM_Item_|Book|Env_(Bush|Grass_Patch|Flower|Plant|Tree_Leaves)|FlowerPatch|Roof|Chimney|Skylight|Antenna|Satellite|Solar|Gutter|DrainPipe|CeilingLight|CeilingFan|Lightswitch|PowerPlug|Airvent|Art_0|Clock|Flag_Wall|Mirror|Curtains|Blinds|Shutters|SecurityLights|Outdoor_Light|Remote|Controller|Computer_(Mouse|Keyboard)|DVD|Plate|Jar|Toaster|Coffee_?Pot|CoffeeMachine|FruitBowl|BreadBin|CuttingBoard|Cheese|Scales|Television_Remote|PetBowl|Drain_01|GardenMarker|Sprinkler|Pizza|Globe|Game_Controller|Toothbrush|Soap|ToiletRoll|Mouthwash|Saw|Can_|Drink|Alcohol|Cutlery|Sausage|Bread|_Lid$|_Joystick|Flowers_|PotPlant_Hanging/;
const SLAB = /ExteriorWall|House_Door_02|InteriorWall|InternalWall|Stairs_WallGap|Fence|Rail|Gate|Window_0|Window_Glass/;
export function colliderKind(name) {
  if (NONE.test(name)) return 'none';
  if (/Env_Tree|Tree_House/.test(name) && !/Tree_Swing|Tree_Base/.test(name)) return 'trunk';
  if (SLAB.test(name)) return 'slab';
  return 'columns';
}
