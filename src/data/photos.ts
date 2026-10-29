import type { ImageMetadata } from 'astro';
import type { L } from './directions';
import miscare from '../assets/photos/miscare.jpg';
import energie from '../assets/photos/energie.jpg';
import stare from '../assets/photos/stare.jpg';
import kids from '../assets/photos/kids.jpg';
import sala from '../assets/photos/sala.jpg';
import grupaBenzi from '../assets/photos/grupa-benzi.jpg';
import grupaGantere from '../assets/photos/grupa-gantere.jpg';
import gantere from '../assets/photos/gantere.jpg';
import stretching from '../assets/photos/stretching.jpg';
import raft from '../assets/photos/raft.jpg';

// Every photo on the site comes from here. v1 uses illustrative stock photos (Unsplash License).
// To use real photos of the gym: replace the file in src/assets/photos/ with the same name, or add a new entry.
export type Photo = { src: ImageMetadata; alt: L; source: string };

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const photos = {
  miscare: { src: miscare, source: u('1534438327276-14e5300c3a48'),
    alt: { ro: 'Rânduri de gantere într-o sală de forță', ru: 'Ряды гантелей в тренажёрном зале' } },
  energie: { src: energie, source: u('1517438322307-e67111335449'),
    alt: { ro: 'Antrenament de box cu labe', ru: 'Тренировка бокса на лапах' } },
  stare: { src: stare, source: u('1506126613408-eca07ce68773'),
    alt: { ro: 'Femeie în meditație, în poziția lotus', ru: 'Женщина медитирует в позе лотоса' } },
  kids: { src: kids, source: u('1655842556539-db2d2099ded1'),
    alt: { ro: 'Copii într-o sală de gimnastică', ru: 'Дети в гимнастическом зале' } },
  sala: { src: sala, source: u('1689877020200-403d8542d95d'),
    alt: { ro: 'Sală de forță cu aparate și bănci', ru: 'Тренажёрный зал с тренажёрами и скамьями' } },
  grupaBenzi: { src: grupaBenzi, source: u('1517130038641-a774d04afb3c'),
    alt: { ro: 'Antrenament de grup cu benzi elastice', ru: 'Групповая тренировка с резинками' } },
  grupaGantere: { src: grupaGantere, source: u('1518310383802-640c2de311b2'),
    alt: { ro: 'Grup de femei cu gantere mici', ru: 'Группа женщин с лёгкими гантелями' } },
  gantere: { src: gantere, source: u('1590239926044-4131f5d0654d'),
    alt: { ro: 'Gantere pe suport', ru: 'Гантели на стойке' } },
  stretching: { src: stretching, source: u('1761035005546-62b8018b212a'),
    alt: { ro: 'Întinderi pe saltele, la o oră de grup', ru: 'Растяжка на ковриках на групповом занятии' } },
  raft: { src: raft, source: u('1597076537061-a6b58163aa45'),
    alt: { ro: 'Raft cu gantere lângă un perete de cărămidă', ru: 'Стойка с гантелями у кирпичной стены' } },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;

export const gallery: PhotoKey[] = ['sala', 'grupaBenzi', 'gantere', 'grupaGantere', 'stretching', 'raft'];

// Stock photos are illustrative; set to false once real photos of the gym replace them.
export const photosAreStock = true;
