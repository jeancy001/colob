/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      // Discover was replaced by the Map section.
      { source: '/discover', destination: '/map', permanent: true },
      // Ideas Hub was renamed Market Insight.
      { source: '/ideas', destination: '/insights', permanent: true },
    ]
  },
}

export default nextConfig
