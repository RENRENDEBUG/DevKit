import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCw } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';

interface BoundaryProps {
  children: ReactNode;
  title: string;
  description: string;
  reloadLabel: string;
}

interface BoundaryState {
  hasError: boolean;
}

class ToolBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Keep diagnostics in the developer console without shipping them anywhere.
    console.error('DevKit tool failed to render', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <Alert variant="error" title={this.props.title} data-testid="tool-error">
        <p>{this.props.description}</p>
        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={() => window.location.reload()}
        >
          <RotateCw aria-hidden="true" className="h-3.5 w-3.5" />
          {this.props.reloadLabel}
        </Button>
      </Alert>
    );
  }
}

/** Catches render and lazy-load errors inside a tool route. */
export function ToolErrorBoundary({ children }: { children: ReactNode }) {
  const { t } = useI18n();

  return (
    <ToolBoundary
      title={t('toolPage.errorTitle')}
      description={t('toolPage.errorDescription')}
      reloadLabel={t('toolPage.reload')}
    >
      {children}
    </ToolBoundary>
  );
}
