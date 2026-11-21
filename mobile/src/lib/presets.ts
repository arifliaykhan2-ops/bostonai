import { tMaybe } from '@/i18n';
import { PRESET_LIST, type Preset } from '../../../supabase/functions/_shared/presets';
import type { GenKind } from './catalog';

/**
 * Presets are prompt templates: `{prompt}` is replaced with the user's text.
 * The list lives in supabase/functions/_shared/presets.ts, so the server applies
 * the same template by id and a tampered client can't change it.
 */
export type { Preset };

export const presetsFor = (kind: GenKind) => PRESET_LIST.filter((p) => p.kind === kind);

/** Preset name in the app language (falls back to the English label). */
export const presetLabel = (p: Preset) => tMaybe(`preset.${p.id}`, p.label);
