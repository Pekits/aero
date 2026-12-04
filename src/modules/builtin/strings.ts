import type { HelpModule } from '../types';

export const breathingStrings: HelpModule['strings'] = {
  es: { title: 'Respirar', summary: 'Respiración guiada 4 · 4 · 6 para bajar el ritmo.' },
  en: { title: 'Breathe', summary: 'Guided 4 · 4 · 6 breathing to slow down.' },
};

export const waveStrings: HelpModule['strings'] = {
  es: { title: 'La ola', summary: 'Observa el impulso subir y bajar durante 10 minutos sin obedecerlo.' },
  en: { title: 'The wave', summary: 'Watch the urge rise and fall for 10 minutes without acting on it.' },
};

export const constellationStrings: HelpModule['strings'] = {
  es: { title: 'Jugar', summary: 'Un juego visual rápido que ocupa tu atención.' },
  en: { title: 'Play', summary: 'A quick visual game that takes up your attention.' },
};

export const groundingStrings: HelpModule['strings'] = {
  es: {
    title: '5-4-3-2-1',
    summary: 'Vuelve al presente usando tus sentidos.',
    intro: 'Nombra en voz baja, una por una',
    senses: ['cosas que puedes ver', 'cosas que puedes tocar', 'cosas que puedes oír', 'cosas que puedes oler', 'cosa que puedes saborear'],
    next: { one: 'Listo, falta {{n}}', other: 'Listo, faltan {{n}}' },
    done: 'Estás aquí, en este momento.',
    again: 'Repetir',
  },
  en: {
    title: '5-4-3-2-1',
    summary: 'Come back to the present through your senses.',
    intro: 'Name them quietly, one by one',
    senses: ['things you can see', 'things you can touch', 'things you can hear', 'things you can smell', 'thing you can taste'],
    next: { one: 'Got it, {{n}} left', other: 'Got it, {{n}} left' },
    done: 'You are here, in this moment.',
    again: 'Again',
  },
};
