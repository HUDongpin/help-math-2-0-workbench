/** Public response identity only. No provider credential or routing data lives here. */
export const NOVA_TUTOR_MODEL = 'openai/gpt-6.1-terra' as const;
export const NOVA_TUTOR_DISPLAY_NAME = 'GPT-6.1 Terra' as const;
export const NOVA_TUTOR_GATEWAY = 'openrouter' as const;

export type NovaTutorModel = typeof NOVA_TUTOR_MODEL;
