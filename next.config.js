/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  async redirects() {
    return [
      {
        source: '/platform',
        destination: '/dashboard',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;