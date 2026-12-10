/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  // Proxy same-origin para a API (ex.: Devin Apps): use NEXT_PUBLIC_API_URL=/backend
  async rewrites() {
    const target = process.env.API_PROXY_TARGET;
    return target ? [{ source: '/backend/:path*', destination: `${target}/:path*` }] : [];
  },
};

module.exports = nextConfig;
