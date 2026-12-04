import type { HelpModule } from '../types';

/**
 * Crisis lines. Verified December 2026: Chile *4141 (MINSAL), Spain 024 (Ministerio de Sanidad).
 * Review this list before each release; numbers change.
 */
export const strings: HelpModule['strings'] = {
  es: {
    title: 'Ayuda urgente y profesional',
    summary: 'Líneas de crisis y cuándo buscar a un profesional.',
    disclaimer:
      'Aero es una herramienta de apoyo. No sustituye a un psicólogo, a un médico ni a la atención de urgencia.',
    dangerTitle: 'Si estás en peligro ahora',
    dangerBody: 'Si piensas en hacerte daño o en quitarte la vida, llama ahora a una de estas líneas o al número de emergencias de tu país. Son gratuitas y confidenciales.',
    lines: [
      { country: 'Chile', name: 'Línea de Prevención del Suicidio', number: '*4141', dial: '*4141', note: 'Gratis desde celulares, 24 h' },
      { country: 'Chile', name: 'Emergencias (SAMU)', number: '131', dial: '131' },
      { country: 'España', name: 'Línea de atención a la conducta suicida', number: '024', dial: '024', note: '24 h' },
      { country: 'España', name: 'Emergencias', number: '112', dial: '112' },
      { country: 'México', name: 'Línea de la Vida', number: '800 911 2000', dial: '8009112000', note: '24 h' },
      { country: 'México', name: 'Emergencias', number: '911', dial: '911' },
    ],
    otherCountries: 'Buscar la línea de tu país',
    otherUrl: 'https://findahelpline.com/es-419',
    proTitle: 'Cuándo buscar ayuda profesional',
    proPoints: [
      'Lo has intentado varias veces y no consigues parar.',
      'Te causa malestar fuerte, ansiedad, depresión o problemas en tu pareja o trabajo.',
      'Lo usas sobre todo para escapar de emociones difíciles.',
      'Hay otras conductas que te preocupan (alcohol, drogas, apuestas).',
    ],
    proBody: 'Busca a un psicólogo con experiencia en conductas compulsivas o terapia cognitivo-conductual. Pedir ayuda es una señal de fuerza, no de fracaso.',
    sosLink: '¿Te sientes en peligro? Ayuda urgente',
    call: 'Llamar a {{name}}',
  },
  en: {
    title: 'Urgent and professional help',
    summary: 'Crisis lines and when to see a professional.',
    disclaimer: 'Aero is a support tool. It does not replace a psychologist, a doctor or emergency care.',
    dangerTitle: 'If you are in danger now',
    dangerBody: 'If you are thinking about hurting yourself or ending your life, call one of these lines or your local emergency number now. They are free and confidential.',
    lines: [
      { country: 'United States', name: '988 Suicide & Crisis Lifeline', number: '988', dial: '988', note: 'Call or text, 24/7' },
      { country: 'United Kingdom', name: 'Samaritans', number: '116 123', dial: '116123', note: '24/7' },
      { country: 'Spain', name: 'Suicide prevention line', number: '024', dial: '024' },
      { country: 'Chile', name: 'Suicide prevention line', number: '*4141', dial: '*4141' },
    ],
    otherCountries: 'Find the line in your country',
    otherUrl: 'https://findahelpline.com',
    proTitle: 'When to seek professional help',
    proPoints: [
      'You have tried several times and cannot stop.',
      'It causes strong distress, anxiety, depression or problems with your partner or work.',
      'You use it mainly to escape difficult emotions.',
      'Other behaviours worry you too (alcohol, drugs, gambling).',
    ],
    proBody: 'Look for a psychologist experienced with compulsive behaviours or cognitive behavioural therapy. Asking for help is a sign of strength, not failure.',
    sosLink: 'Feeling in danger? Urgent help',
    call: 'Call {{name}}',
  },
};
