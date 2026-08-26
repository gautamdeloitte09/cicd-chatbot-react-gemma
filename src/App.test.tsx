import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

vi.mock('./lib/gemma', () => ({
  activeModel: 'test-model',
  askGemma: vi.fn().mockResolvedValue('test response'),
}));

const configuredBranding = {
  brand: {
    organizationName: 'GAUTAM-AI',
    website: 'https://gautam-ai.com',
    slogan: 'AI is Good',
    colors: { primary: '#FFDF00', secondary: '#004040' },
    logo: { title: 'https://example.com/logo.png', favicon: 'https://example.com/favicon.png' },
    chatbot: { avatar: 'https://example.com/avatar.png', face: 'https://example.com/face.png' },
  },
};

describe('branded app', () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => configuredBranding }));
    document.head.innerHTML = '<link rel="icon" href="/favicon.ico">';
  });

  it('renders configured identity, theme, and document metadata', async () => {
    render(<App />);

    expect(await screen.findByText('GAUTAM-AI')).toBeInTheDocument();
    expect(screen.getByText(/AI is Good powered by test-model/)).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', 'https://gautam-ai.com/');
    expect(screen.getByText('GAUTAM-AI').closest('.app')).toHaveStyle({ '--accent': '#FFDF00', '--user': '#004040' });
    await waitFor(() => expect(document.title).toBe('GAUTAM-AI - AI is Good'));
    expect(document.querySelector('link[rel="icon"]')).toHaveAttribute('href', 'https://example.com/favicon.png');
  });

  it('keeps the message thread usable when the avatar asset fails', async () => {
    render(<App />);
    await screen.findByText('GAUTAM-AI');
    fireEvent.click(screen.getAllByRole('button', { name: /write a github actions workflow/i })[0]);

    await screen.findByText('test response');
    const avatar = await waitFor(() => document.querySelector('.msg__avatar'));
    if (!avatar) throw new Error('Expected the model avatar to render');
    fireEvent.error(avatar);
    expect(screen.getAllByText('GAUTAM-AI').length).toBeGreaterThanOrEqual(2);
  });

  it('renders with defaults when branding cannot be loaded', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    render(<App />);
    expect(await screen.findByText('CIDBot')).toBeInTheDocument();
    expect(screen.getAllByPlaceholderText(/ask/i)[0]).toBeInTheDocument();
  });
});