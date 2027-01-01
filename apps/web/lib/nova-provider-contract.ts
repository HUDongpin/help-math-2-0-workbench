/** Public response identity only. No provider credential or routing data lives here. */
export const NOVA_TUTOR_MODEL = 'openai/gpt-6.1-terra' as const;
export const NOVA_DIRECT_OPENAI_MODEL = 'gpt-5.6-luna' as const;
export const NOVA_TUTOR_DISPLAY_NAME = 'GPT-6.1 Terra' as const;
export const NOVA_TUTOR_GATEWAY = 'openrouter' as const;

export type NovaTutorModel = typeof NOVA_TUTOR_MODEL | typeof NOVA_DIRECT_OPENAI_MODEL;

export function isNovaTutorModel(value: unknown): value is NovaTutorModel {
  return value === NOVA_TUTOR_MODEL || value === NOVA_DIRECT_OPENAI_MODEL;
}

export function novaTutorProvider(model: NovaTutorModel) {
  return model === NOVA_DIRECT_OPENAI_MODEL ? 'openai' : NOVA_TUTOR_GATEWAY;
}
