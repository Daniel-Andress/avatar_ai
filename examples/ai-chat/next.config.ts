import type { NextConfig } from 'next'

const config: NextConfig = {
  // Avatar AI ships each character's CSS next to its code; let Next bundle it on the server too.
  transpilePackages: ['avatar-ai']
}

export default config
