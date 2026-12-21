import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '@/app/App';
import { AppProviders } from '@/app/AppProviders';

function renderApp(initialPath = '/') {
  const user = userEvent.setup();
  const result = render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AppProviders>
        <App />
      </AppProviders>
    </MemoryRouter>,
  );
  return { user, ...result };
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.className = '';
  document.documentElement.lang = 'en';
  document.title = '';
});

describe('DevKit application shell', () => {
  it('renders the homepage with 30 registry cards and workspace sections', () => {
    renderApp();

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /the developer toolbox that respects your privacy/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByTestId('tool-card')).toHaveLength(30);
    expect(screen.getByTestId('favorites-section')).toBeInTheDocument();
    expect(screen.getByTestId('recent-section')).toBeInTheDocument();

    for (const name of [
      'JSON & Data',
      'Encoding & Decoding',
      'Developer Utilities',
      'Time & Numbers',
      'Network & APIs',
      'Images & More',
    ]) {
      expect(screen.getByRole('heading', { level: 3, name })).toBeInTheDocument();
    }
  });

  it('filters tools through category routes', () => {
    renderApp('/category/json');

    expect(
      screen.getByRole('heading', { level: 1, name: /JSON & Data tools/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByTestId('tool-card')).toHaveLength(5);
    expect(screen.queryByTestId('favorites-section')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open JSON Formatter' })).toBeInTheDocument();
  });

  it('renders an independent route for a tool and records it as recently used', async () => {
    renderApp('/tools/base64');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Base64 Encoder / Decoder' }),
    ).toBeInTheDocument();
    expect(await screen.findByTestId('base64-input')).toBeInTheDocument();
    expect(document.title).toContain('Base64 Encoder / Decoder');

    const stored = JSON.parse(
      window.localStorage.getItem('devkit-preferences') ?? '{}',
    ) as { recent?: string[] };
    expect(stored.recent?.[0]).toBe('base64');
  });

  it('renders real tool UI for registry entries', async () => {
    renderApp('/tools/uuid-generator');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'UUID Generator' }),
    ).toBeInTheDocument();
    expect(await screen.findByTestId('uuid-count')).toBeInTheDocument();
    expect(screen.getByTestId('uuid-generate')).toBeEnabled();
  });

  it('opens search with Ctrl+K, filters results and navigates to a tool', async () => {
    const { user } = renderApp();

    expect(screen.queryByTestId('search-dialog')).not.toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(await screen.findByTestId('search-dialog')).toBeInTheDocument();

    await user.type(screen.getByTestId('search-input'), 'base64 encoder');
    const results = await screen.findAllByTestId('search-result');
    expect(results[0]).toHaveAttribute('data-tool-id', 'base64');

    await user.click(results[0]!);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Base64 Encoder / Decoder' }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('search-dialog')).not.toBeInTheDocument();
  });

  it('closes search with Escape and shows an empty state for unknown terms', async () => {
    const { user } = renderApp();
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    await user.type(screen.getByTestId('search-input'), 'zzzz-no-tool');
    expect(await screen.findByText('No tools found')).toBeInTheDocument();

    fireEvent.keyDown(screen.getByTestId('search-dialog'), { key: 'Escape' });
    expect(screen.queryByTestId('search-dialog')).not.toBeInTheDocument();
  });

  it('switches between dark and light themes and persists the choice', async () => {
    const { user } = renderApp();
    expect(document.documentElement).toHaveClass('dark');

    await user.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement).not.toHaveClass('dark');
    expect(window.localStorage.getItem('devkit-theme')).toBe('light');

    await user.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement).toHaveClass('dark');
    expect(window.localStorage.getItem('devkit-theme')).toBe('dark');
  });

  it('switches the interface to Simplified Chinese', async () => {
    const { user } = renderApp();

    await user.click(screen.getByTestId('language-toggle'));
    expect(
      await screen.findByRole('heading', { level: 1, name: '尊重你隐私的开发者工具箱。' }),
    ).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('zh-CN');
    expect(window.localStorage.getItem('devkit-language')).toBe('zh-CN');
    expect(screen.getAllByTestId('tool-card')).toHaveLength(30);
    expect(screen.getByTestId('search-trigger')).toHaveTextContent('搜索工具');
  });

  it('adds and removes favorites and shows them on the homepage', async () => {
    const { user } = renderApp();

    await user.click(screen.getByTestId('favorite-json-formatter'));
    const favorites = screen.getByTestId('favorites-section');
    expect(within(favorites).getByTestId('compact-tool-item')).toHaveAttribute(
      'data-tool-id',
      'json-formatter',
    );
    expect(screen.getByTestId('favorites-count')).toHaveTextContent('1');
    expect(screen.getByTestId('favorite-json-formatter')).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByTestId('favorite-json-formatter'));
    expect(within(favorites).queryByTestId('compact-tool-item')).not.toBeInTheDocument();
    expect(screen.getByTestId('favorites-count')).toHaveTextContent('0');
  });

  it('records recently used tools and lets the user clear history', async () => {
    const { user } = renderApp();

    await user.click(screen.getByRole('link', { name: 'Open JSON Minifier' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'JSON Minifier' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'DevKit home' }));
    const recent = await screen.findByTestId('recent-section');
    expect(within(recent).getByTestId('compact-tool-item')).toHaveAttribute(
      'data-tool-id',
      'json-minifier',
    );

    await user.click(within(recent).getByTestId('clear-recent'));
    expect(within(recent).queryByTestId('compact-tool-item')).not.toBeInTheDocument();
  });

  it('shows a 404 page for unknown tools and categories', () => {
    renderApp('/tools/not-a-real-tool');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(document.title).toContain('Page not found');
  });

  it('shows a 404 page for an unknown category', () => {
    renderApp('/category/not-a-category');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});
