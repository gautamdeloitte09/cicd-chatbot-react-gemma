import { describe, expect, it, vi } from 'vitest';
import { defaultBranding, loadBranding, parseBranding } from './branding';

describe('branding configuration', () => {
  it('parses the configured organization, colors, and assets', () => {
    const branding = parseBranding({
      brand: {
        organizationName: 'GAUTAM-AI',
        website: 'https://gautam-ai.com',
        slogan: 'AI is Good',
        colors: { primary: '#FFDF00', secondary: '#004040' },
        logo: { title: 'https://example.com/logo.png', favicon: 'https://example.com/favicon.png' },
        chatbot: { avatar: 'https://example.com/avatar.png', face: 'https://example.com/face.png' },
      },
    });

    expect(branding.organizationName).toBe('GAUTAM-AI');
    expect(branding.colors).toEqual({ primary: '#FFDF00', secondary: '#004040' });
    expect(branding.chatbot.avatar).toBe('https://example.com/avatar.png');
  });

  it('falls back when the response fails or optional fields are malformed', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('offline'));
    expect(await loadBranding(fetcher)).toBe(defaultBranding);

    const branding = parseBranding({ brand: { colors: { primary: 'yellow' }, logo: { title: 'not a url' } } });
    expect(branding.organizationName).toBe(defaultBranding.organizationName);
    expect(branding.colors.primary).toBe(defaultBranding.colors.primary);
    expect(branding.logo.title).toBe('');
  });

  it('loads branding relative to the Vite deployment base path', async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    await loadBranding(fetcher);
    expect(fetcher).toHaveBeenCalledWith('/branding.json');
  });
});