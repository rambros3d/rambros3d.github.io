interface HardwareProjectBase {
  /** Display name of the project. */
  project_name: string;
  /** Overrides the derived route id. Required when no GitHub link is given. */
  project_id?: string;
  /** Overrides the GitHub description, README heading and OSHWLab summary. */
  summary?: string;
  /** Overrides the GitHub README image and OSHWLab thumbnail. */
  thumbnail?: string;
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
    project_name: 'FishyServo',
  },
  {
    link: 'https://github.com/rambros3d/Miniata/blob/main/README.md',
    project_name: 'Miniata',
    oshwlab: 'https://oshwlab.com/shreeramlive/project_argqnhvk',
  },
];
