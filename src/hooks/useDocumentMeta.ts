import { useEffect } from 'react';

const DEFAULT_DESCRIPTION =
  'DevKit is a free, open-source toolbox for developers. 30 fast, privacy-friendly tools for JSON, encoding, time, network, media and more.';

/** Keep the document title and description meta tag in sync with the current page. */
export function useDocumentMeta(title: string, description?: string): void {
  useEffect(() => {
    document.title = title;

    if (description) {
      let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.content = description;
    }

    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = title;
    const ogDescription = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    if (ogDescription) ogDescription.content = description ?? DEFAULT_DESCRIPTION;
  }, [title, description]);
}
