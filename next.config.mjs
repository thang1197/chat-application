/** @type {import('next').NextConfig} */
const nextConfig = {
    swcMinify: true, // Enable SWC minification
    compiler: {
        // removeConsole: {
        //     exclude: ["error", "warn"]
        // },
    },
    experimental: {
        serverActions: {
            bodySizeLimit: '10mb',
        },
    },
};

export default nextConfig;
