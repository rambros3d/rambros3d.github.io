# Tasks: Hardware Batch 2

## 1. Registry entries

Entries to add (project_id | project_name | OSHWLab URL):

- `basic-led-blinky` | Beating Heart - 555 Timer Astable & Monostable Demo | https://oshwlab.com/shreeramlive/basic-led-blinky
- `nano-8316-motor-driver` | MicroSpora - SimpleFOC | https://oshwlab.com/rambros/nano-8316-motor-driver
- `dragon-railway-s3` | TrackLink V1 - Prototype for Dragon Railway Locomotive | https://oshwlab.com/rambros/dragon-railway-s3
- `rc470` | RCX-S3: Advanced Control for RC Scale models | https://oshwlab.com/shreeramlive/rc470
- `mikro-rc` | Mikro V1 - tiny board for tiny robots | https://oshwlab.com/shreeramlive/mikro-rc
- `tiny-s2_copy_copy` | express S2 - Mini ESP32S2 board | https://oshwlab.com/shreeramlive/tiny-s2_copy_copy
- `bio-sas` | Bio-SAS: Sensing And Stimulation | https://oshwlab.com/shreeramlive/bio-sas
- `bio-boss` | Bio-BOSS: Blood Oxygen Spectral Sensor | https://oshwlab.com/shreeramlive/bio-boss
- `rambros-jelly` | Jelly Fish Light - PCB Structure | https://oshwlab.com/shreeramlive/rambros-jelly
- `rambros-gtrack` | G Track - Ultimate control board for RC models | https://oshwlab.com/shreeramlive/rambros-gtrack
- `rambros-railman` | RailMan - Remote for Model Trains | https://oshwlab.com/shreeramlive/rambros-railman
- `rambros-carousel` | Colorful Merry-Go-Round Ride | https://oshwlab.com/shreeramlive/rambros-carousel
- `bio-addac` | Bio-ADDAC | https://oshwlab.com/shreeramlive/bio-addac
- `rambros-tracklink` | TrackLink V2 - Advanced Controller for Model Trains | https://oshwlab.com/rambros/rambros-tracklink
- `karambit` | SPARK Karambit - 2026 Competition Demo | https://oshwlab.com/shreeramlive/project_hfthomfw
- `mikro-v2` | Mikro v2 - tiny board for tiny trucks | https://oshwlab.com/shreeramlive/mikro-v2
- `tracklink-v3` | TrackLink V3 - Mini Control Board for RC Models | https://oshwlab.com/shreeramlive/tracklink-v3
- `bio-vans` | Bio-VANS: Voltage Amplifier for Neural Signals | https://oshwlab.com/shreeramlive/bio-vans
- `floral-ruler` | Mini PCB Ruler - Floral Design | https://oshwlab.com/shreeramlive/floral-ruler
- `bob2025` | EasyEDA Bear - Generator REX | https://oshwlab.com/shreeramlive/bob2025
- `mfsz2025` | Rosy Bear - Maker Faire Keychain | https://oshwlab.com/shreeramlive/mfsz2025

- [x] 1.1 Add the 21 listed entries to `src/data/hardware.ts` with `oshwlab`, `project_name` and explicit `project_id`, and no `link`; verify the registry has 23 entries and 21 of them are OSHWLab-only.
- [x] 1.2 Run `npm run refresh:hardware`; verify 21 new snapshot files exist under `src/data/snapshots/`, each containing raw source content, its OSHWLab URL and `fetchedAt`.

## 2. Metadata row and dates

- [x] 2.1 Remove the "Source repository" button from `src/pages/hardware/[project_id].astro` and add a Source entry to the metadata row; verify GitHub-only projects show a GitHub link, OSHWLab-only projects show an OSHWLab link, and dual-source projects show both, each opening in a new tab with `rel="noopener"`.
- [x] 2.2 Replace timestamp display with an ordinal date formatter producing values such as `26th Jan, 2026`; verify 1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st and 26th suffixes and that no time component remains.
- [x] 2.3 Verify the metadata row still appears only when OSHWLab data exists and that License remains unchanged.

## 3. Verification

- [x] 3.1 Run `npm run check` and `npm run build`; verify all 23 project routes and the sitemap entries exist in `dist/`.
- [x] 3.2 Inspect built pages for the new project names, Source links and ordinal date format, and run `openspec validate hardware-batch-2 --strict`.
