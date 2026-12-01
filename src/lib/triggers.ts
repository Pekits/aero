import { BatteryLow, Brain, CloudRain, Ellipsis, Hourglass, House, type LucideIcon, Moon, Smartphone, UserRound, Zap } from 'lucide-react-native';

import type { TriggerKey } from '../store';

export const TRIGGER_ICONS: Record<TriggerKey, LucideIcon> = {
  boredom: Hourglass,
  stress: Zap,
  loneliness: UserRound,
  tiredness: BatteryLow,
  anxiety: Brain,
  sadness: CloudRain,
  socialMedia: Smartphone,
  night: Moon,
  alone: House,
  other: Ellipsis,
};
