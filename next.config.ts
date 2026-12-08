/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  experimental: {
    cacheComponents: false,
  },
};

export default nextConfig;