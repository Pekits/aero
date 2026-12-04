import type { LucideIcon } from 'lucide-react-native';
import type React from 'react';

export type Tone = 'sky' | 'lilac' | 'sage' | 'dawn';

/**
 * A module's own texts. Every module brings `title` and `summary`; anything else is free-form
 * and read with the module's `t()` / `tl()` (same syntax as the app dictionaries).
 */
export type ModuleDict = { title: string; summary: string; [key: string]: unknown };

/**
 * A help tool. Modules plug into fixed places ("slots") of the app; a module fills only the
 * slots it needs. To add one: create a folder in `src/modules/`, export a `HelpModule` and list
 * it in `registry.ts`. Nothing else in the app needs to change.
 */
export type HelpModule = {
  /** Stable id: used in URLs (`/tool/<id>`) and as the key of the module's saved data. Never rename. */
  id: string;
  icon: LucideIcon;
  tone: Tone;
  strings: { es: ModuleDict; en: ModuleDict };
  /** One line on why it helps (shown on the tool screen). Key inside `strings`, optional. */
  evidenceKey?: string;

  /** Tab inside the SOS screen (dark background). The label is `strings.sosLabel` or `title`. */
  SosPanel?: React.ComponentType;
  /** Block shown in the SOS screen under the reasons (dark background). */
  SosSection?: React.ComponentType;
  /** Where `SosSection` goes: after your reasons (default) or at the end, under your trusted person. */
  sosSectionPlacement?: 'top' | 'bottom';
  /** Full screen, opened at `/tool/<id>` and listed in Home › Tools. */
  Screen?: React.ComponentType;
  /** Card shown on Home above the lesson of the day (light background). */
  HomeCard?: React.ComponentType;
};
