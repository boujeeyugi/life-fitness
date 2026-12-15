import type { ImageMetadata } from 'astro';
import type { DirectionId, L } from './directions';
import denis from '../assets/trainers/denis.webp';
import inna from '../assets/trainers/inna.webp';
import irina from '../assets/trainers/irina.webp';
import maria from '../assets/trainers/maria.webp';
import sorina from '../assets/trainers/sorina.webp';

export type Trainer = {
  id: string;
  name: L;
  role: L;
  directions: DirectionId[]; // where the trainer is shown on direction pages; empty = home page only
  photo: ImageMetadata | null; // real portrait, null shows the "photo soon" placeholder
};

// Real trainers and portraits. Roles and directions are not known yet: add them here when confirmed.
const coach: L = { ro: 'Antrenor', ru: 'Тренер' };

export const trainers: Trainer[] = [
  { id: 'denis', name: { ro: 'Denis', ru: 'Денис' }, role: coach, directions: [], photo: denis },
  { id: 'inna', name: { ro: 'Inna', ru: 'Инна' }, role: coach, directions: [], photo: inna },
  { id: 'irina', name: { ro: 'Irina', ru: 'Ирина' }, role: coach, directions: [], photo: irina },
  { id: 'maria', name: { ro: 'Maria', ru: 'Мария' }, role: coach, directions: [], photo: maria },
  { id: 'sorina', name: { ro: 'Sorina', ru: 'Сорина' }, role: coach, directions: [], photo: sorina },
];
