import { JA_BUNDLE } from './locales/ja';
import { DE_BUNDLE, EN_BUNDLE, RU_BUNDLE } from './locales/en_de_ru';
import { EO_BUNDLE, IS_BUNDLE, SL_BUNDLE } from './locales/sl_eo_is';
import { AIN_BUNDLE, IU_BUNDLE, KA_BUNDLE, KL_BUNDLE } from './locales/ka_kl_iu_ain';
import type {
  LanguageCode,
  LocalizedTruthLog,
  SectorId,
  TranslationBundle,
  TruthLogId,
} from './types';

export * from './types';

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  ja: JA_BUNDLE,
  sl: SL_BUNDLE,
  ka: KA_BUNDLE,
  ain: AIN_BUNDLE,
  en: EN_BUNDLE,
  de: DE_BUNDLE,
  ru: RU_BUNDLE,
  eo: EO_BUNDLE,
  is: IS_BUNDLE,
  kl: KL_BUNDLE,
  iu: IU_BUNDLE,
};

export const VALID_LANGUAGE_CODES: readonly LanguageCode[] = [
  'ja',
  'sl',
  'ka',
  'ain',
  'en',
  'de',
  'ru',
  'eo',
  'is',
  'kl',
  'iu',
];

export function normalizeLanguageCode(raw: string | null | undefined): LanguageCode {
  if (!raw) return 'ja';
  const found = VALID_LANGUAGE_CODES.find((code) => code === raw);
  return found ?? 'ja';
}

export function getBundle(lang: LanguageCode): TranslationBundle {
  return TRANSLATIONS[lang] ?? JA_BUNDLE;
}

export function formatTemplate(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : '',
  );
}

export const LOG_META: Record<TruthLogId, { sector: SectorId; timestamp: string }> = {
  log0: { sector: 1, timestamp: '2024/11/14 23:18' },
  log1: { sector: 1, timestamp: '1994/11/03 01:42' },
  log_east: { sector: 1, timestamp: '2024/11/15 00:08' },
  log_train: { sector: 2, timestamp: '1994/11/06 00:55' },
  log2: { sector: 2, timestamp: '1994/11/08 02:19' },
  log3: { sector: 3, timestamp: '2024/11/15 00:41' },
  log_substation: { sector: 4, timestamp: '1994/11/09 02:48' },
  log_misaki_bag: { sector: 4, timestamp: '2024/11/15 01:04' },
  log_excavation: { sector: 4, timestamp: '1994/11/14 03:15' },
  log_bunker: { sector: 5, timestamp: '1994/11/12 03:30' },
  log_escape_cam: { sector: 5, timestamp: '1994/11/14 03:52' },
  final_tape: { sector: 5, timestamp: '1994/11/14 04:00' },
};

export const ALL_LOG_IDS: readonly TruthLogId[] = [
  'log0',
  'log1',
  'log_east',
  'log_train',
  'log2',
  'log3',
  'log_substation',
  'log_misaki_bag',
  'log_excavation',
  'log_bunker',
  'log_escape_cam',
  'final_tape',
];

export function getLocalizedTruthLog(
  lang: LanguageCode,
  id: TruthLogId,
): LocalizedTruthLog {
  const bundle = getBundle(lang);
  const meta = LOG_META[id];
  const localized = bundle.truthLogs[id];
  return {
    id,
    sector: meta.sector,
    timestamp: meta.timestamp,
    title: localized.title,
    body: localized.body,
  };
}

export function getAllLocalizedTruthLogs(lang: LanguageCode): LocalizedTruthLog[] {
  return ALL_LOG_IDS.map((id) => getLocalizedTruthLog(lang, id));
}
