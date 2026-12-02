import type { NextConfig } from 'next';

const config: NextConfig = {
  devIndicators: false,
  experimental: { agentUpgrade: 'security' },
  // Next 16 requires an explicit allowlist. 85 keeps re-encoded photography from softening;
  // 82 and 80 are the comic cover and page qualities.
  images: { qualities: [75, 80, 82, 85] },
};
export default config;
