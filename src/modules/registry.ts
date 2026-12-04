import { breathingModule, constellationModule, groundingModule, waveModule } from './builtin';
import { checkinModule } from './checkin';
import { crisisModule } from './crisis';
import { ifThenModule } from './ifThen';
import type { HelpModule } from './types';

/**
 * Every help tool in the app, in display order. Add new modules here.
 * The SOS tabs, SOS sections, Home cards and the Tools list are all built from this list.
 */
export const MODULES: HelpModule[] = [
  breathingModule,
  waveModule,
  groundingModule,
  constellationModule,
  checkinModule,
  ifThenModule,
  crisisModule,
];

export const moduleById = (id: string) => MODULES.find((m) => m.id === id);
export const sosPanels = () => MODULES.filter((m) => m.SosPanel);
export const sosSections = () => MODULES.filter((m) => m.SosSection);
export const homeCards = () => MODULES.filter((m) => m.HomeCard);
export const tools = () => MODULES.filter((m) => m.Screen);
