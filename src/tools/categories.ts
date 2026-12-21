import { Binary, Braces, Clock3, Code2, Globe2, Image } from 'lucide-react';
import type { CategoryDefinition, CategoryId } from './types';

export const categories: CategoryDefinition[] = [
  {
    id: 'json',
    path: '/category/json',
    icon: Braces,
    nameKey: 'categories.json.name',
    descriptionKey: 'categories.json.description',
    iconClass: 'text-blue-600 dark:text-blue-400',
    surfaceClass: 'bg-blue-500/10',
  },
  {
    id: 'encoding',
    path: '/category/encoding',
    icon: Binary,
    nameKey: 'categories.encoding.name',
    descriptionKey: 'categories.encoding.description',
    iconClass: 'text-violet-600 dark:text-violet-400',
    surfaceClass: 'bg-violet-500/10',
  },
  {
    id: 'developer',
    path: '/category/developer',
    icon: Code2,
    nameKey: 'categories.developer.name',
    descriptionKey: 'categories.developer.description',
    iconClass: 'text-amber-600 dark:text-amber-400',
    surfaceClass: 'bg-amber-500/10',
  },
  {
    id: 'time',
    path: '/category/time',
    icon: Clock3,
    nameKey: 'categories.time.name',
    descriptionKey: 'categories.time.description',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
    surfaceClass: 'bg-emerald-500/10',
  },
  {
    id: 'network',
    path: '/category/network',
    icon: Globe2,
    nameKey: 'categories.network.name',
    descriptionKey: 'categories.network.description',
    iconClass: 'text-cyan-600 dark:text-cyan-400',
    surfaceClass: 'bg-cyan-500/10',
  },
  {
    id: 'media',
    path: '/category/media',
    icon: Image,
    nameKey: 'categories.media.name',
    descriptionKey: 'categories.media.description',
    iconClass: 'text-rose-600 dark:text-rose-400',
    surfaceClass: 'bg-rose-500/10',
  },
];

export function isCategoryId(value: string | undefined | null): value is CategoryId {
  return categories.some((category) => category.id === value);
}

export function getCategoryById(id: string | undefined | null): CategoryDefinition | undefined {
  return categories.find((category) => category.id === id);
}
