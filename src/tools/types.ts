import type { ComponentType, LazyExoticComponent } from 'react';
import type { LucideIcon } from 'lucide-react';

export type CategoryId = 'json' | 'encoding' | 'developer' | 'time' | 'network' | 'media';

export type ToolStatus = 'stable' | 'planned';

export type ToolPrivacy = 'local' | 'browser-network' | 'doh';

export interface ToolDefinition {
  /** Stable, URL-safe identifier. Also used as the route slug. */
  id: string;
  /** Canonical English metadata. Display text is resolved from i18n resources. */
  name: string;
  description: string;
  category: CategoryId;
  path: string;
  keywords: string[];
  component: LazyExoticComponent<ComponentType>;
  icon: LucideIcon;
  privacy: ToolPrivacy;
  status: ToolStatus;
}

export interface CategoryDefinition {
  id: CategoryId;
  path: string;
  icon: LucideIcon;
  nameKey: `categories.${CategoryId}.name`;
  descriptionKey: `categories.${CategoryId}.description`;
  iconClass: string;
  surfaceClass: string;
  /** Gradient tile classes used for category headers and fallback tool icons. */
  gradientClass: string;
}

/** Props passed to every tool page by the tool shell, if a tool needs them. */
export interface ToolComponentProps {
  toolId: string;
}
