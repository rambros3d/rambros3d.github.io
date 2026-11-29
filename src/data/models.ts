interface ModelBase {
  /** Route id and Printables slug. */
  model_id: string;
  /** Display name of the model. */
  model_name: string;
  /** Overrides the source summary. */
  summary?: string;
  /** Overrides the source thumbnail. */
  thumbnail?: string;
  /** Overrides the source description HTML. */
  description?: string;
  /** Optional Cults3D project URL. */
  cults3d?: string;
}

/** A model needs at least one source URL. Printables is preferred for content. */
export type ModelEntry = ModelBase & (
  | { printables: string; makerworld?: string; thingiverse?: string; cults3d?: string }
  | { printables?: undefined; makerworld: string; thingiverse?: string; cults3d?: string }
  | { printables?: undefined; makerworld?: undefined; thingiverse: string; cults3d?: string }
  | { printables?: undefined; makerworld?: undefined; thingiverse?: undefined; cults3d: string }
);

/** Single source of truth for the models portfolio. */
export const models: ModelEntry[] = [
  {
    model_id: "happy-head-custom-creality-k1-toolhead-cover",
    model_name: "Happy Head (Custom creality K1 toolhead cover)",
    printables: "https://www.printables.com/model/1776447-happy-head-custom-creality-k1-toolhead-cover",
  },
  {
    model_id: "cf-cab-dragon-auto",
    model_name: "CF Cab - Dragon Auto",
    printables: "https://www.printables.com/model/1554708-cf-cab-dragon-auto",
  },
  {
    model_id: "cf85-day-cab-4x2-5000mm-flatbed-dragon-auto",
    model_name: "CF85 Day Cab 4X2 5000mm Flatbed - Dragon Auto",
    printables: "https://www.printables.com/model/1554766-cf85-day-cab-4x2-5000mm-flatbed-dragon-auto",
  },
  {
    model_id: "gp60-locomotive-csx-dragon-railway",
    model_name: "GP60 Locomotive (CSX) - Dragon Railway",
    printables: "https://www.printables.com/model/1311769-gp60-locomotive-csx-dragon-railway",
  },
  {
    model_id: "mp15ac-locomotive-dragon-railway",
    model_name: "MP15AC Locomotive - Dragon Railway",
    printables: "https://www.printables.com/model/1311794-mp15ac-locomotive-dragon-railway",
  },
  {
    model_id: "gp15-locomotive-bnsf-dragon-railway",
    model_name: "GP15 Locomotive (BNSF) - Dragon Railway",
    printables: "https://www.printables.com/model/1311841-gp15-locomotive-bnsf-dragon-railway",
  },
  {
    model_id: "gp15-locomotive-csx-dragon-railway",
    model_name: "GP15 Locomotive (CSX) - Dragon Railway",
    printables: "https://www.printables.com/model/1311850-gp15-locomotive-csx-dragon-railway",
  },
  {
    model_id: "gp60m-locomotive-sf-dragon-railway",
    model_name: "GP60M Locomotive (SF) - Dragon Railway",
    printables: "https://www.printables.com/model/1311997-gp60m-locomotive-sf-dragon-railway",
  },
  {
    model_id: "gp60m-locomotive-bnsf-dragon-railway",
    model_name: "GP60M Locomotive (BNSF) - Dragon Railway",
    printables: "https://www.printables.com/model/1311871-gp60m-locomotive-bnsf-dragon-railway",
  },
  {
    model_id: "gp60b-locomotive-dragon-railway",
    model_name: "GP60B Locomotive - Dragon Railway",
    printables: "https://www.printables.com/model/1312012-gp60b-locomotive-dragon-railway",
  },
  {
    model_id: "ballasted-train-tracks-dragon-railway",
    model_name: "Ballasted Train Tracks - Dragon Railway",
    printables: "https://www.printables.com/model/1203791-ballasted-train-tracks-dragon-railway",
  },
  {
    model_id: "drextruder-custom-creality-k1-extruder",
    model_name: "Drextruder  (Custom creality K1 extruder)",
    printables: "https://www.printables.com/model/1434329-drextruder-custom-creality-k1-extruder",
  },
  {
    model_id: "g-wagon-3d-printed-4x4-rc-car-chassis",
    model_name: "G-Wagon - 3D printed 4x4 RC car (Chassis)",
    printables: "https://www.printables.com/model/295474-g-wagon-3d-printed-4x4-rc-car-chassis",
  },
  {
    model_id: "tamil-face-dial-for-3d-printed-perpetual-calendar",
    model_name: "Tamil Face Dial for 3D Printed Perpetual Calendar Clock Ver. 2",
    printables: "https://www.printables.com/model/1325694-tamil-face-dial-for-3d-printed-perpetual-calendar",
  },
  {
    model_id: "auto-coupler-v1-dragon-railway",
    model_name: "Auto Coupler V1 - Dragon Railway",
    printables: "https://www.printables.com/model/346775-auto-coupler-v1-dragon-railway",
  },
  {
    model_id: "auto-coupler-v2-dragon-railway",
    model_name: "Auto Coupler V2 - Dragon Railway",
    printables: "https://www.printables.com/model/1093272-auto-coupler-v2-dragon-railway",
  },
  {
    model_id: "g-scale-auto-coupler-v2-dragon-railway",
    model_name: "G Scale Auto Coupler V2 - Dragon Railway",
    printables: "https://www.printables.com/model/1312740-g-scale-auto-coupler-v2-dragon-railway",
  },
  {
    model_id: "g-scale-auto-coupler-v1-dragon-railway",
    model_name: "G Scale Auto Coupler V1 - Dragon Railway",
    printables: "https://www.printables.com/model/1312732-g-scale-auto-coupler-v1-dragon-railway",
  },
  {
    model_id: "g-scale-bogie-freight-1800-920-dragon-railway",
    model_name: "G Scale Bogie Freight 1800 920 - Dragon Railway",
    printables: "https://www.printables.com/model/1312150-g-scale-bogie-freight-1800-920-dragon-railway",
  },
  {
    model_id: "g-scale-bogie-freight-1750-840-dragon-railway",
    model_name: "G Scale Bogie Freight 1750 840 - Dragon Railway",
    printables: "https://www.printables.com/model/1312148-g-scale-bogie-freight-1750-840-dragon-railway",
  },
  {
    model_id: "g-scale-bogie-freight-1650-840-dragon-railway",
    model_name: "G Scale Bogie Freight 1650 840 - Dragon Railway",
    printables: "https://www.printables.com/model/1312146-g-scale-bogie-freight-1650-840-dragon-railway",
  },
  {
    model_id: "g-scale-bogie-freight-v1-dragon-railway",
    model_name: "G Scale Bogie Freight V1 - Dragon Railway",
    printables: "https://www.printables.com/model/1312138-g-scale-bogie-freight-v1-dragon-railway",
  },
  {
    model_id: "ore-hopper-24-foot-dragon-railway",
    model_name: "Ore Hopper 24 Foot - Dragon Railway",
    printables: "https://www.printables.com/model/1312134-ore-hopper-24-foot-dragon-railway",
  },
  {
    model_id: "tanker-car-8000-gallon-dragon-railway",
    model_name: "Tanker Car 8000 Gallon - Dragon Railway",
    printables: "https://www.printables.com/model/1312123-tanker-car-8000-gallon-dragon-railway",
  },
  {
    model_id: "hopper-covered-2970-cubic-foot-dragon-railway",
    model_name: "Hopper Covered 2970 Cubic Foot - Dragon Railway",
    printables: "https://www.printables.com/model/1312102-hopper-covered-2970-cubic-foot-dragon-railway",
  },
  {
    model_id: "hopper-open-3-bay-40-foot-dragon-railway",
    model_name: "Hopper Open 3 Bay 40 Foot - Dragon Railway",
    printables: "https://www.printables.com/model/1312084-hopper-open-3-bay-40-foot-dragon-railway",
  },
  {
    model_id: "gondola-car-6400-cubic-foot-dragon-railway",
    model_name: "Gondola Car 6400 Cubic Foot - Dragon Railway",
    printables: "https://www.printables.com/model/1312066-gondola-car-6400-cubic-foot-dragon-railway",
  },
  {
    model_id: "box-car-50-foot-dragon-railway",
    model_name: "Box Car 50 Foot - Dragon Railway",
    printables: "https://www.printables.com/model/1312057-box-car-50-foot-dragon-railway",
  },
  {
    model_id: "bogie-freight-1800-920-dragon-railway",
    model_name: "Bogie Freight 1800 920 - Dragon Railway",
    printables: "https://www.printables.com/model/1312040-bogie-freight-1800-920-dragon-railway",
  },
  {
    model_id: "bogie-freight-1750-840-dragon-railway",
    model_name: "Bogie Freight 1750 840 - Dragon Railway",
    printables: "https://www.printables.com/model/1312036-bogie-freight-1750-840-dragon-railway",
  },
  {
    model_id: "bogie-freight-1650-840-dragon-railway",
    model_name: "Bogie Freight 1650 840 - Dragon Railway",
    printables: "https://www.printables.com/model/1312018-bogie-freight-1650-840-dragon-railway",
  },
  {
    model_id: "g-scale-blomberg-b-bogie-dragon-railway",
    model_name: "G Scale Blomberg B Bogie - Dragon Railway",
    printables: "https://www.printables.com/model/1191334-g-scale-blomberg-b-bogie-dragon-railway",
  },
  {
    model_id: "bogie-freight-v1-dragon-railway",
    model_name: "Bogie Freight V1 - Dragon Railway",
    printables: "https://www.printables.com/model/1184508-bogie-freight-v1-dragon-railway",
  },
  {
    model_id: "blomberg-b-bogie-dragon-railway",
    model_name: "Blomberg B Bogie - Dragon Railway",
    printables: "https://www.printables.com/model/1092595-blomberg-b-bogie-dragon-railway",
  },
  {
    model_id: "f7-locomotive-b-unit-dragon-railway",
    model_name: "F7 Locomotive B-unit - Dragon Railway",
    printables: "https://www.printables.com/model/408490-f7-locomotive-b-unit-dragon-railway",
  },
  {
    model_id: "gp60-locomotive-sp-dragon-railway",
    model_name: "GP60 Locomotive (SP) - Dragon Railway",
    printables: "https://www.printables.com/model/388509-gp60-locomotive-sp-dragon-railway",
  },
  {
    model_id: "gp7-locomotive-dragon-railway",
    model_name: "GP7 Locomotive - Dragon Railway",
    printables: "https://www.printables.com/model/375826-gp7-locomotive-dragon-railway",
  },
  {
    model_id: "hopper-cars-dragon-railway",
    model_name: "Hopper Cars - Dragon Railway",
    printables: "https://www.printables.com/model/357451-hopper-cars-dragon-railway",
  },
  {
    model_id: "gondola-car-dragon-railway",
    model_name: "Gondola Car - Dragon Railway",
    printables: "https://www.printables.com/model/357429-gondola-car-dragon-railway",
  },
  {
    model_id: "tanker-car-dragon-railway",
    model_name: "Tanker Car - Dragon Railway",
    printables: "https://www.printables.com/model/356543-tanker-car-dragon-railway",
  },
  {
    model_id: "box-car-w-doors-dragon-railway",
    model_name: "BOX Car w/ Doors - Dragon Railway",
    printables: "https://www.printables.com/model/353604-box-car-w-doors-dragon-railway",
  },
  {
    model_id: "train-tracks-dragon-railway",
    model_name: "Train Tracks - Dragon Railway",
    printables: "https://www.printables.com/model/346663-train-tracks-dragon-railway",
  },
  {
    model_id: "f7-locomotive-dragon-railway",
    model_name: "F7 Locomotive - Dragon Railway",
    printables: "https://www.printables.com/model/346667-f7-locomotive-dragon-railway",
  },
  {
    model_id: "speed-cube-3x3",
    model_name: "Speed Cube 3X3",
    printables: "https://www.printables.com/model/831850-speed-cube-3x3",
  },
  {
    model_id: "mintray-tic-tac-shooter-for-safe-and-fun-play",
    model_name: "MINTRAY - TIC TAC Shooter for Safe and Fun play",
    printables: "https://www.printables.com/model/830619-mintray-tic-tac-shooter-for-safe-and-fun-play",
  },
  {
    model_id: "tracklink-mount-dragon-railway",
    model_name: "TrackLink Mount - Dragon Railway",
    printables: "https://www.printables.com/model/1241228-tracklink-mount-dragon-railway",
  },
  {
    model_id: "autocoupler-educational-model-dragon-railway",
    model_name: "AutoCoupler Educational Model - Dragon Railway",
    printables: "https://www.printables.com/model/1072842-autocoupler-educational-model-dragon-railway",
  },
  {
    model_id: "ultra-low-profile-turn-table",
    model_name: "Ultra Low Profile Turn Table",
    printables: "https://www.printables.com/model/1052948-ultra-low-profile-turn-table",
  },
  {
    model_id: "exit-the-lot-unblock-puzzle",
    model_name: "Exit The Lot - Unblock Puzzle",
    printables: "https://www.printables.com/model/984576-exit-the-lot-unblock-puzzle",
  },
  {
    model_id: "kawai-tsugite-japanese-wood-joint",
    model_name: "Kawai Tsugite (Japanese Wood Joint)",
    printables: "https://www.printables.com/model/975194-kawai-tsugite-japanese-wood-joint",
  },
  {
    model_id: "backhoe-loader-print-in-place-torture-test",
    model_name: "Backhoe Loader - Print In Place - Torture Test",
    printables: "https://www.printables.com/model/646340-backhoe-loader-print-in-place-torture-test",
  },
  {
    model_id: "pocket-caliper-keychain",
    model_name: "Pocket Caliper Keychain",
    printables: "https://www.printables.com/model/478464-pocket-caliper-keychain",
  },
  {
    model_id: "traffic-cones-stackable-design",
    model_name: "Traffic cones - Stackable design",
    printables: "https://www.printables.com/model/410607-traffic-cones-stackable-design",
  },
  {
    model_id: "easyrailer-train-placement-tool-for-dragon-railway",
    model_name: "EasyRailer - Train placement tool for Dragon Railway",
    printables: "https://www.printables.com/model/389142-easyrailer-train-placement-tool-for-dragon-railway",
  },
  {
    model_id: "g-wagon-3d-printed-4x4-rc-car-body",
    model_name: "G-Wagon - 3D printed 4x4 RC car (Body)",
    printables: "https://www.printables.com/model/308760-g-wagon-3d-printed-4x4-rc-car-body",
  },
  {
    model_id: "dragon-r1-open-source-rc-car",
    model_name: "Dragon R1 - Open Source RC car",
    printables: "https://www.printables.com/model/240045-dragon-r1-open-source-rc-car",
  },
  {
    model_id: "kawai-tsugite-puzzle-box",
    model_name: "Kawai Tsugite Puzzle Box",
    printables: "https://www.printables.com/model/984558-kawai-tsugite-puzzle-box",
  },
];
