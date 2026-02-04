/** @type {import('next').NextConfig} */
const nextConfig = {
  // NO usar 'export' - necesitamos las API routes
  images: {
    unoptimized: true,
  },
  transpilePackages: ['jsqr'],
}

export default nextConfig;
