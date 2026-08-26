export interface Branding {
  organizationName: string;
  website: string;
  slogan: string;
  colors: {
    primary: string;
    secondary: string;
  };
  logo: {
    title: string;
    favicon: string;
  };
  chatbot: {
    avatar: string;
    face: string;
  };
}

export const defaultBranding: Branding = {
  organizationName: 'CIDBot',
  website: '',
  slogan: 'CI/CD assistant',
  colors: {
    primary: '#2f9e6e',
    secondary: '#1f6feb',
  },
  logo: {
    title: '',
    favicon: '',
  },
  chatbot: {
    avatar: '',
    face: '',
  },
};

function nonEmptyString(value: unknown, fallback: string) {
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function color(value: unknown, fallback: string) {
  return typeof value === 'string' && /^#[\da-f]{6}$/i.test(value) ? value : fallback;
}

function url(value: unknown, fallback: string) {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  try {
    return new URL(value).toString();
  } catch {
    return fallback;
  }
}

export function parseBranding(value: unknown): Branding {
  const brand = value && typeof value === 'object' && 'brand' in value
    ? (value as { brand?: unknown }).brand
    : undefined;
  const source = brand && typeof brand === 'object' ? brand as Record<string, unknown> : {};
  const colors = source.colors && typeof source.colors === 'object' ? source.colors as Record<string, unknown> : {};
  const logo = source.logo && typeof source.logo === 'object' ? source.logo as Record<string, unknown> : {};
  const chatbot = source.chatbot && typeof source.chatbot === 'object' ? source.chatbot as Record<string, unknown> : {};

  return {
    organizationName: nonEmptyString(source.organizationName, defaultBranding.organizationName),
    website: url(source.website, defaultBranding.website),
    slogan: nonEmptyString(source.slogan, defaultBranding.slogan),
    colors: {
      primary: color(colors.primary, defaultBranding.colors.primary),
      secondary: color(colors.secondary, defaultBranding.colors.secondary),
    },
    logo: {
      title: url(logo.title, defaultBranding.logo.title),
      favicon: url(logo.favicon, defaultBranding.logo.favicon),
    },
    chatbot: {
      avatar: url(chatbot.avatar, defaultBranding.chatbot.avatar),
      face: url(chatbot.face, defaultBranding.chatbot.face),
    },
  };
}

export async function loadBranding(fetcher: typeof fetch = fetch): Promise<Branding> {
  try {
    const response = await fetcher(`${import.meta.env.BASE_URL}branding.json`);
    if (!response.ok) throw new Error(`Branding request failed with status ${response.status}`);
    return parseBranding(await response.json());
  } catch {
    return defaultBranding;
  }
}