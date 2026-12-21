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
  it('renders the redesigned homepage with 10 featured tools and expands to 30', async () => {
    const { user } = renderApp();

    expect(screen.getByRole('heading', { level: 1, name: 'DevKit' })).toBeInTheDocument();
    expect(screen.getByText('The Open Source Developer Toolbox')).toBeInTheDocument();
    expect(screen.getAllByTestId('tool-card')).toHaveLength(10);
    expect(screen.getByTestId('recent-section')).toBeInTheDocument();
    expect(screen.getByTestId('favorites-section')).toBeInTheDocument();
    expect(screen.getByTestId('open-source-section')).toBeInTheDocument();
    expect(screen.getByTestId('open-source-button')).toHaveAttribute('href', expect.stringContaining('github.com'));

    const toggle = screen.getByTestId('toggle-all-tools');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(screen.getAllByTestId('tool-card')).toHaveLength(30);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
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
    ) as { recent?: string[]; recentUsedAt?: Record<string, number> };
    expect(stored.recent?.[0]).toBe('base64');
    expect(typeof stored.recentUsedAt?.base64).toBe('number');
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
    expect(screen.getByRole('heading', { level: 1, name: 'DevKit' })).toBeInTheDocument();
    expect(screen.getByText('开源开发者工具箱')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('zh-CN');
    expect(window.localStorage.getItem('devkit-language')).toBe('zh-CN');
    expect(screen.getAllByTestId('tool-card')).toHaveLength(10);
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
    expect(screen.getByTestId('favorite-json-formatter')).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByTestId('favorite-json-formatter'));
    expect(within(favorites).queryByTestId('compact-tool-item')).not.toBeInTheDocument();
    expect(screen.getByTestId('favorite-json-formatter')).toHaveAttribute('aria-pressed', 'false');
  });

  it('records recently used tools and clears history from Settings', async () => {
    const { user } = renderApp();

    await user.click(screen.getByRole('link', { name: 'Open Base64 Encoder / Decoder' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Base64 Encoder / Decoder' }),
    ).toBeInTheDocument();

    await user.click(screen.getAllByRole('link', { name: 'DevKit home' })[0]!);
    const recent = await screen.findByTestId('recent-section');
    expect(within(recent).getByTestId('compact-tool-item')).toHaveAttribute(
      'data-tool-id',
      'base64',
    );

    await user.click(screen.getByTestId('nav-settings'));
    expect(screen.getByTestId('settings-page')).toBeInTheDocument();
    expect(screen.getByTestId('settings-recent-count')).toHaveTextContent('1');

    await user.click(screen.getByTestId('settings-clear-history'));
    expect(screen.getByTestId('settings-recent-count')).toHaveTextContent('0');
    expect(screen.getByTestId('settings-clear-history')).toBeDisabled();

    await user.click(screen.getAllByRole('link', { name: 'DevKit home' })[0]!);
    const recentAfter = await screen.findByTestId('recent-section');
    expect(within(recentAfter).queryByTestId('compact-tool-item')).not.toBeInTheDocument();
  });

  it('renders settings and about pages and updates preferences', async () => {
    const { user } = renderApp('/settings');

    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument();
    await user.click(screen.getByTestId('settings-theme-light'));
    expect(document.documentElement).not.toHaveClass('dark');
    await user.click(screen.getByTestId('settings-theme-dark'));

    await user.click(screen.getByTestId('nav-about'));
    expect(screen.getByTestId('about-page')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'About DevKit' })).toBeInTheDocument();

    await user.click(screen.getByTestId('nav-settings'));
    await user.click(screen.getByTestId('settings-language-zh'));
    expect(screen.getByRole('heading', { level: 1, name: '设置' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('zh-CN');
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
