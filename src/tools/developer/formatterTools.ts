import type { Plugin } from 'prettier';
import { format as formatSqlLibrary, type KeywordCase, type SqlLanguage } from 'sql-formatter';
import { MAX_TEXT_LENGTH } from '@/lib/limits';
import { ToolError } from '@/lib/toolError';

export type SqlDialect = Extract<SqlLanguage, 'sql' | 'mysql' | 'postgresql' | 'sqlite' | 'tsql'>;
export type SqlCase = KeywordCase;
export type SqlIndent = 2 | 4 | 'tab';

export interface SqlFormatOptions {
  dialect: SqlDialect;
  keywordCase: SqlCase;
  indent: SqlIndent;
}

/** Format SQL locally with sql-formatter. */
export function formatSqlQuery(input: string, options: SqlFormatOptions): string {
  try {
    return formatSqlLibrary(input, {
      language: options.dialect,
      keywordCase: options.keywordCase,
      tabWidth: options.indent === 'tab' ? 2 : options.indent,
      useTabs: options.indent === 'tab',
    }).trimEnd();
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    throw new ToolError('errors.invalidSql', { message });
  }
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : '';
}

/**
 * Format JavaScript in the browser with Prettier. Prettier and its parser
 * plugins are dynamically imported on first use, so they never ship in the
 * initial bundle or in other tools' chunks.
 */
export async function formatJavaScript(input: string): Promise<string> {
  if (input.length > MAX_TEXT_LENGTH) {
    throw new ToolError('errors.inputTooLarge', { limit: MAX_TEXT_LENGTH });
  }
  try {
    const prettier = await import('prettier/standalone');
    const babel = await import('prettier/plugins/babel');
    const estree = await import('prettier/plugins/estree');
    const plugins = [babel, estree] as unknown as Plugin[];
    return await prettier.format(input, {
      parser: 'babel',
      plugins,
      printWidth: 90,
      tabWidth: 2,
      useTabs: false,
      semi: true,
      singleQuote: true,
    });
  } catch (error) {
    throw new ToolError('errors.formatFailed', { message: errorText(error) });
  }
}

/** Beautify CSS in the browser with the Prettier PostCSS parser. */
export async function formatCss(input: string): Promise<string> {
  if (input.length > MAX_TEXT_LENGTH) {
    throw new ToolError('errors.inputTooLarge', { limit: MAX_TEXT_LENGTH });
  }
  try {
    const prettier = await import('prettier/standalone');
    const postcss = await import('prettier/plugins/postcss');
    const plugins = [postcss] as unknown as Plugin[];
    return await prettier.format(input, {
      parser: 'css',
      plugins,
      printWidth: 90,
      tabWidth: 2,
      useTabs: false,
      singleQuote: true,
    });
  } catch (error) {
    throw new ToolError('errors.formatFailed', { message: errorText(error) });
  }
}
