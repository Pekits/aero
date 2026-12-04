import { Footprints, Sparkles, Waves, Wind } from 'lucide-react-native';

import { Constellation } from '../../components/Constellation';
import type { HelpModule } from '../types';
import { Breathing } from './Breathing';
import { Grounding } from './Grounding';
import { breathingStrings, constellationStrings, groundingStrings, waveStrings } from './strings';
import { UrgeWave } from './UrgeWave';

export const breathingModule: HelpModule = { id: 'breathe', icon: Wind, tone: 'lilac', strings: breathingStrings, SosPanel: Breathing };
export const waveModule: HelpModule = { id: 'wave', icon: Waves, tone: 'sky', strings: waveStrings, SosPanel: UrgeWave };
export const groundingModule: HelpModule = { id: 'grounding', icon: Footprints, tone: 'sage', strings: groundingStrings, SosPanel: Grounding };
export const constellationModule: HelpModule = { id: 'game', icon: Sparkles, tone: 'dawn', strings: constellationStrings, SosPanel: Constellation };
