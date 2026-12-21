export interface SearchableTool {
  id: string;
  name: string;
  description: string;
  keywords: string[];
}

export interface LocalizedText {
  name: string;
  description: string;
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Score one tool against a query. Every whitespace-separated term must match
 * at least one field (name, localized text, description, keywords or id).
 * Higher scores mean the match is more likely to be what the user wants.
 */
export function scoreTool(
  tool: SearchableTool,
  query: string,
  localized?: LocalizedText,
): number {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return 1;

  const names = [tool.name, localized?.name ?? ''].map(normalize).filter(Boolean);
  const descriptions = [tool.description, localized?.description ?? '']
    .map(normalize)
    .filter(Boolean);
  const keywords = tool.keywords.map(normalize).filter(Boolean);
  const id = normalize(tool.id);
  const allText = [...names, ...descriptions, ...keywords, id, normalize(tool.id.replace(/-/g, ' '))].join(' ');

  let total = 0;
  for (const term of terms) {
    if (!allText.includes(term)) return 0;

    let termScore = 1;
    if (names.some((name) => name === term)) termScore = 120;
    else if (names.some((name) => name.startsWith(term))) termScore = 90;
    else if (names.some((name) => name.includes(term))) termScore = 70;
    else if (id === term || id.startsWith(term)) termScore = 55;
    else if (keywords.some((keyword) => keyword === term)) termScore = 45;
    else if (keywords.some((keyword) => keyword.startsWith(term))) termScore = 35;
    else if (descriptions.some((description) => description.includes(term))) termScore = 20;
    else termScore = 10;

    total += termScore;
  }

  return total;
}

/**
 * Filter and rank tools for a search query. An empty query preserves registry
 * order. Ties keep their original order for stable results.
 */
export function searchTools<T extends SearchableTool>(
  tools: readonly T[],
  query: string,
  getLocalized?: (tool: T) => LocalizedText,
): T[] {
  if (!normalize(query)) return [...tools];

  return tools
    .map((tool, index) => ({
      tool,
      index,
      score: scoreTool(tool, query, getLocalized?.(tool)),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.tool);
}
