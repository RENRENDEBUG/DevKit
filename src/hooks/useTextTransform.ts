import { useCallback, useMemo, useState } from 'react';
import { useI18n } from '@/i18n';
import { getErrorMessage } from '@/lib/toolError';

export interface TextTransformResult {
  input: string;
  setInput: (value: string) => void;
  output: string;
  error: string | null;
  clear: () => void;
  isProcessing: boolean;
}

/**
 * Reactive text-in / text-out state with localized error handling.
 * The transform is evaluated for every non-empty input. Pure tool functions
 * throw ToolError for expected validation failures.
 */
export function useTextTransform(
  transform: (input: string) => string,
  initialInput = '',
): TextTransformResult {
  const { t } = useI18n();
  const [input, setInput] = useState(initialInput);

  const result = useMemo(() => {
    if (input.length === 0) return { output: '', error: null as string | null };
    try {
      return { output: transform(input), error: null as string | null };
    } catch (error) {
      return { output: '', error: getErrorMessage(error, t) };
    }
  }, [input, transform, t]);

  const clear = useCallback(() => setInput(''), []);

  return {
    input,
    setInput,
    output: result.output,
    error: result.error,
    clear,
    isProcessing: false,
  };
}
