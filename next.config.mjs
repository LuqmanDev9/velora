/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: false,
  experimental: {
    partialPrefetching: false,
  },
};

export default nextConfig;