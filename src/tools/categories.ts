import { Binary, Braces, Clock3, Globe2, Image, Sparkles } from 'lucide-react';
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
    gradientClass: 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25',
  },
  {
    id: 'encoding',
    path: '/category/encoding',
    icon: Binary,
    nameKey: 'categories.encoding.name',
    descriptionKey: 'categories.encoding.description',
    iconClass: 'text-violet-600 dark:text-violet-400',
    surfaceClass: 'bg-violet-500/10',
    gradientClass:
      'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/25',
  },
  {
    id: 'developer',
    path: '/category/developer',
    icon: Sparkles,
    nameKey: 'categories.developer.name',
    descriptionKey: 'categories.developer.description',
    iconClass: 'text-amber-600 dark:text-amber-400',
    surfaceClass: 'bg-amber-500/10',
    gradientClass:
      'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/25',
  },
  {
    id: 'time',
    path: '/category/time',
    icon: Clock3,
    nameKey: 'categories.time.name',
    descriptionKey: 'categories.time.description',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
    surfaceClass: 'bg-emerald-500/10',
    gradientClass:
      'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25',
  },
  {
    id: 'network',
    path: '/category/network',
    icon: Globe2,
    nameKey: 'categories.network.name',
    descriptionKey: 'categories.network.description',
    iconClass: 'text-cyan-600 dark:text-cyan-400',
    surfaceClass: 'bg-cyan-500/10',
    gradientClass: 'bg-gradient-to-br from-cyan-500 to-sky-600 text-white shadow-lg shadow-cyan-500/25',
  },
  {
    id: 'media',
    path: '/category/media',
    icon: Image,
    nameKey: 'categories.media.name',
    descriptionKey: 'categories.media.description',
    iconClass: 'text-rose-600 dark:text-rose-400',
    surfaceClass: 'bg-rose-500/10',
    gradientClass: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/25',
  },
];

export function isCategoryId(value: string | undefined | null): value is CategoryId {
  return categories.some((category) => category.id === value);
}

export function getCategoryById(id: string | undefined | null): CategoryDefinition | undefined {
  return categories.find((category) => category.id === id);
}
