import type { TranslationKey } from '@/i18n';
import type { CategoryDefinition, ToolDefinition } from '@/tools/types';

type Translate = (key: TranslationKey, params?: Record<string, string | number>) => string;

/** Resolve a tool's display name from the i18n dictionary for the active language. */
export function getToolName(tool: ToolDefinition, t: Translate): string {
  return t(`tools.${tool.id}.name` as TranslationKey);
}

/** Resolve a tool's display description from the i18n dictionary. */
export function getToolDescription(tool: ToolDefinition, t: Translate): string {
  return t(`tools.${tool.id}.description` as TranslationKey);
}

export function getCategoryName(category: CategoryDefinition, t: Translate): string {
  return t(category.nameKey);
}

export function getCategoryDescription(category: CategoryDefinition, t: Translate): string {
  return t(category.descriptionKey);
}
