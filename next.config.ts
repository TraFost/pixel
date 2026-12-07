import type { NextConfig } from 'next';

const config: NextConfig = {
  // Cross-origin isolation lets Rocky's language model run on several threads. Without it, one thread.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
        ],
      },
    ];
  },
};

export default config;
