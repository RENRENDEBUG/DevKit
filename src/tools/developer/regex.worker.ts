import { ToolError } from '@/lib/toolError';
import {
  findRegexMatches,
  type RegexWorkerRequest,
  type RegexWorkerResponse,
} from './regexTools';

interface WorkerScope {
  onmessage: ((event: MessageEvent<RegexWorkerRequest>) => void) | null;
  postMessage: (message: RegexWorkerResponse) => void;
}

const workerScope = self as unknown as WorkerScope;

workerScope.onmessage = (event) => {
  const { pattern, flags, input } = event.data;

  try {
    const result = findRegexMatches(pattern, flags, input);
    workerScope.postMessage({ ok: true, result });
  } catch (error) {
    if (error instanceof ToolError) {
      workerScope.postMessage({ ok: false, key: error.key, params: error.params });
    } else {
      workerScope.postMessage({
        ok: false,
        key: 'errors.invalidRegex',
        params: { message: '' },
      });
    }
  }
};
