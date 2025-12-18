/** @type {import('next').NextConfig} */
const nextConfig = {
    typescript: {
        ignoreBuildErrors: true,
    },
    eslint: {
        ignoreDuringBuilds: true,
    },
    async redirects() {
        return [
            {
                source: '/',
                destination: '/dashboard',
                permanent: false,
            },
            {
                source: '/platform',
                destination: '/dashboard',
                permanent: true,
            },
        ];
    },
};

export default nextConfig;
