interface HardwareProjectBase {
  /** Display name of the project. */
  project_name: string;
  /** Overrides the derived route id. Required when no GitHub link is given. */
  project_id?: string;
  /** Overrides the GitHub description, README heading and OSHWLab summary. */
  summary?: string;
  /** Overrides the GitHub README image and OSHWLab thumbnail. */
  thumbnail?: string;
  /** Optional store URL; displays a Buy Now button on the detail page. */
  store?: string;
}

/**
 * A project needs a GitHub link, an OSHWLab URL, or both. GitHub content and
 * derived values always take precedence over OSHWLab values.
 */
export type HardwareProjectEntry = HardwareProjectBase & (
  | { link: string; oshwlab?: string }
  | { link?: undefined; oshwlab: string; project_id: string }
);

/** Single source of truth for the hardware portfolio. */
export const hardwareProjects: HardwareProjectEntry[] = [
  {
    link: 'https://github.com/rambros3d/FishyServo/blob/main/README.md',
    project_id: 'fishyservo',
    project_name: 'FishyServo',
  },
  {
    link: 'https://github.com/rambros3d/Miniata/blob/main/README.md',
    project_id: 'miniata',
    project_name: 'Miniata',
    oshwlab: 'https://oshwlab.com/shreeramlive/project_argqnhvk',
  },
  {
    project_id: 'basic-led-blinky',
    project_name: 'Beating Heart - 555 Timer Astable & Monostable Demo',
    oshwlab: 'https://oshwlab.com/shreeramlive/basic-led-blinky',
  },
  {
    project_id: 'nano-8316-motor-driver',
    project_name: 'MicroSpora - SimpleFOC',
    oshwlab: 'https://oshwlab.com/rambros/nano-8316-motor-driver',
    store: 'https://www.makerfabs.com/simplefoc-microspora.html',
  },
  {
    project_id: 'dragon-railway-s3',
    project_name: 'TrackLink V1 - Prototype for Dragon Railway Locomotive',
    oshwlab: 'https://oshwlab.com/rambros/dragon-railway-s3',
  },
  {
    project_id: 'rc470',
    project_name: 'RCX-S3: Advanced Control for RC Scale models',
    oshwlab: 'https://oshwlab.com/shreeramlive/rc470',
  },
  {
    project_id: 'mikro-rc',
    project_name: 'Mikro V1 - tiny board for tiny robots',
    oshwlab: 'https://oshwlab.com/shreeramlive/mikro-rc',
  },
  {
    project_id: 'tiny-s2',
    project_name: 'express S2 - Mini ESP32S2 board',
    oshwlab: 'https://oshwlab.com/shreeramlive/tiny-s2_copy_copy',
  },
  {
    project_id: 'bio-sas',
    project_name: 'Bio-SAS: Sensing And Stimulation',
    oshwlab: 'https://oshwlab.com/shreeramlive/bio-sas',
  },
  {
    project_id: 'bio-boss',
    project_name: 'Bio-BOSS: Blood Oxygen Spectral Sensor',
    oshwlab: 'https://oshwlab.com/shreeramlive/bio-boss',
  },
  {
    project_id: 'rambros-jelly',
    project_name: 'Jelly Fish Light - PCB Structure',
    oshwlab: 'https://oshwlab.com/shreeramlive/rambros-jelly',
  },
  {
    project_id: 'rambros-gtrack',
    project_name: 'G Track - Ultimate control board for RC models',
    oshwlab: 'https://oshwlab.com/shreeramlive/rambros-gtrack',
  },
  {
    project_id: 'rambros-railman',
    project_name: 'RailMan - Remote for Model Trains',
    oshwlab: 'https://oshwlab.com/shreeramlive/rambros-railman',
  },
  {
    project_id: 'rambros-carousel',
    project_name: 'Colorful Merry-Go-Round Ride',
    oshwlab: 'https://oshwlab.com/shreeramlive/rambros-carousel',
  },
  {
    project_id: 'bio-addac',
    project_name: 'Bio-ADDAC',
    oshwlab: 'https://oshwlab.com/shreeramlive/bio-addac',
  },
  {
    project_id: 'rambros-tracklink',
    project_name: 'TrackLink V2 - Advanced Controller for Model Trains',
    oshwlab: 'https://oshwlab.com/rambros/rambros-tracklink',
  },
  {
    project_id: 'karambit',
    project_name: 'SPARK Karambit - 2026 Competition Demo',
    oshwlab: 'https://oshwlab.com/shreeramlive/project_hfthomfw',
  },
  {
    project_id: 'mikro-v2',
    project_name: 'Mikro v2 - tiny board for tiny trucks',
    oshwlab: 'https://oshwlab.com/shreeramlive/mikro-v2',
  },
  {
    project_id: 'tracklink-v3',
    project_name: 'TrackLink V3 - Mini Control Board for RC Models',
    oshwlab: 'https://oshwlab.com/shreeramlive/tracklink-v3',
    store: 'https://www.elecrow.com/tracklink-v3-dragon-railway.html',
  },
  {
    project_id: 'bio-vans',
    project_name: 'Bio-VANS: Voltage Amplifier for Neural Signals',
    oshwlab: 'https://oshwlab.com/shreeramlive/bio-vans',
  },
  {
    project_id: 'floral-ruler',
    project_name: 'Mini PCB Ruler - Floral Design',
    oshwlab: 'https://oshwlab.com/shreeramlive/floral-ruler',
  },
  {
    project_id: 'bob2025',
    project_name: 'EasyEDA Bear - Generator REX',
    oshwlab: 'https://oshwlab.com/shreeramlive/bob2025',
  },
  {
    project_id: 'mfsz2025',
    project_name: 'Rosy Bear - Maker Faire Keychain',
    oshwlab: 'https://oshwlab.com/shreeramlive/mfsz2025',
  },
];
