import type { NextConfig } from 'next';

function buildAllowedDevOrigins(): string[] {
  const origins = new Set<string>([
    'localhost',
    '127.0.0.1',
    '**.run.app',
    '**.europe-west2.run.app',
    '**.googleusercontent.com',
    '**.proxy.googlers.com',
  ]);

  const addHost = (raw?: string) => {
    if (!raw) return;
    for (const part of raw.split(',')) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      try {
        const parsed = trimmed.includes('://') ? new URL(trimmed) : new URL(`https://${trimmed}`);
        if (parsed.hostname) origins.add(parsed.hostname);
      } catch {
        origins.add(trimmed);
      }
    }
  };

  addHost(process.env.APP_URL);
  addHost(process.env.NG_ALLOWED_HOSTS);
  return Array.from(origins);
}

const nextConfig: NextConfig = {
  allowedDevOrigins: buildAllowedDevOrigins(),
  serverExternalPackages: ['better-sqlite3', 'maxmind'],
  poweredByHeader: false,
};

export default nextConfig;
