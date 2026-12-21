import { useParams } from 'react-router-dom';
import { ToolShell } from '@/components/tools/ToolShell';
import { getToolById } from '@/tools/registry';
import { NotFoundPage } from './NotFoundPage';

/** Resolves a registry tool by slug and renders it inside the shared shell. */
export function ToolRoute() {
  const { toolId } = useParams<{ toolId: string }>();
  const tool = getToolById(toolId);

  if (!tool) return <NotFoundPage />;

  // Keying by id remounts the tool when navigating between two tool pages.
  return <ToolShell key={tool.id} tool={tool} />;
}
