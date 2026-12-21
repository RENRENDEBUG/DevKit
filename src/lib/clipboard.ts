/**
 * Copy text with the async Clipboard API, falling back to a hidden textarea
 * for browsers or contexts where the Clipboard API is unavailable.
 */
export async function copyText(text: string): Promise<void> {
  if (!text) {
    throw new Error('Nothing to copy');
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Permission denied or an insecure context: try the legacy path below.
    }
  }

  if (typeof document === 'undefined') {
    throw new Error('Clipboard is unavailable');
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  let succeeded = false;
  try {
    succeeded = document.execCommand('copy');
  } finally {
    textarea.remove();
  }

  if (!succeeded) {
    throw new Error('Copy command was rejected');
  }
}
