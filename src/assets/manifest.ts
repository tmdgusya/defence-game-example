export type UnitAsset = {
  id: string;
  sheetTextureKey: string;
  imagePath: string;
  atlasPath: string;
  frameRate: number;
  frameWidth: number;
  frameHeight: number;
};

const assetPath = (relativePath: string) =>   new URL(relativePath, import.meta.env.BASE_URL).toString();

export const mapAsset = {
  key: "map-pirate-defense-large",
  path: assetPath("assets/maps/pirate_defense_map_large.png"),
};

export const pirateUnits: UnitAsset[] = [
  {
    id: "pirate-cannon-fire",
    sheetTextureKey: "pirate-cannon-fire-sheet",
    imagePath: assetPath("assets/units/pirates/pirate-cannon-fire-sheet.png"),
    atlasPath: assetPath("assets/units/pirates/pirate-cannon-fire-sheet.json"),
    frameRate: 10,
    frameWidth: 128,
    frameHeight: 128,
  },
  {
    id: "pirate-captain-fire",
    sheetTextureKey: "pirate-captain-fire-sheet",
    imagePath: assetPath("assets/units/pirates/pirate-captain-fire-sheet.png"),
    atlasPath: assetPath("assets/units/pirates/pirate-captain-fire-sheet.json"),
    frameRate: 10,
    frameWidth: 128,
    frameHeight: 128,
  },
  {
    id: "pirate-heavy-fire",
    sheetTextureKey: "pirate-heavy-fire-sheet",
    imagePath: assetPath("assets/units/pirates/pirate-heavy-fire-sheet.png"),
    atlasPath: assetPath("assets/units/pirates/pirate-heavy-fire-sheet.json"),
    frameRate: 8,
    frameWidth: 128,
    frameHeight: 128,
  },
  {
    id: "pirate-mage-fire",
    sheetTextureKey: "pirate-mage-fire-sheet",
    imagePath: assetPath("assets/units/pirates/pirate-mage-fire-sheet.png"),
    atlasPath: assetPath("assets/units/pirates/pirate-mage-fire-sheet.json"),
    frameRate: 10,
    frameWidth: 128,
    frameHeight: 128,
  },
  {
    id: "pirate-siege-fire",
    sheetTextureKey: "pirate-siege-fire-sheet",
    imagePath: assetPath("assets/units/pirates/pirate-siege-fire-sheet.png"),
    atlasPath: assetPath("assets/units/pirates/pirate-siege-fire-sheet.json"),
    frameRate: 7,
    frameWidth: 128,
    frameHeight: 128,
  },
];

export const navyUnits: UnitAsset[] = [
  {
    id: "navy-soldier-walk",
    sheetTextureKey: "navy-soldier-walk-sheet",
    imagePath: assetPath("assets/units/navy/navy-soldier-walk-sheet.png"),
    atlasPath: assetPath("assets/units/navy/navy-soldier-walk-sheet.json"),
    frameRate: 7,
    frameWidth: 128,
    frameHeight: 128,
  },
  {
    id: "navy-scout-walk",
    sheetTextureKey: "navy-scout-walk-sheet",
    imagePath: assetPath("assets/units/navy/navy-scout-walk-sheet.png"),
    atlasPath: assetPath("assets/units/navy/navy-scout-walk-sheet.json"),
    frameRate: 12,
    frameWidth: 128,
    frameHeight: 128,
  },
  {
    id: "navy-heavy-walk",
    sheetTextureKey: "navy-heavy-walk-sheet",
    imagePath: assetPath("assets/units/navy/navy-heavy-walk-sheet.png"),
    atlasPath: assetPath("assets/units/navy/navy-heavy-walk-sheet.json"),
    frameRate: 6,
    frameWidth: 128,
    frameHeight: 128,
  },
  {
    id: "navy-officer-walk",
    sheetTextureKey: "navy-officer-walk-sheet",
    imagePath: assetPath("assets/units/navy/navy-officer-walk-sheet.png"),
    atlasPath: assetPath("assets/units/navy/navy-officer-walk-sheet.json"),
    frameRate: 8,
    frameWidth: 128,
    frameHeight: 128,
  },
  {
    id: "navy-admiral-walk",
    sheetTextureKey: "navy-admiral-walk-sheet",
    imagePath: assetPath("assets/units/navy/navy-admiral-walk-sheet.png"),
    atlasPath: assetPath("assets/units/navy/navy-admiral-walk-sheet.json"),
    frameRate: 7,
    frameWidth: 128,
    frameHeight: 128,
  },
];

export const allUnits = [...pirateUnits, ...navyUnits];
