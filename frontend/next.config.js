/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    const backendUrl = process.env.FRAPPE_URL || process.env.NEXT_PUBLIC_FRAPPE_URL || 'http://localhost:8000';
    return [
      {
        source: '/api/method/:path*',
        destination: `${backendUrl}/api/method/:path*`,
      },
      {
        source: '/api/resource/:path*',
        destination: `${backendUrl}/api/resource/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      // Backblaze B2 — all regions
      { protocol: 'https', hostname: '**.backblazeb2.com' },
      // Frappe-hosted files (LMS course thumbnails stored on the LMS server)
      { protocol: 'http', hostname: 'lms.localhost' },
      // Public CDN fallbacks used in CMS defaults
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'picsum.photos' },
    ],
  },
};

module.exports = nextConfig;
