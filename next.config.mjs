/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return [
      { source: "/vystoupeni", destination: "/show", permanent: true },
      { source: "/tabor", destination: "/camp", permanent: true },
      { source: "/treninky", destination: "/akce", permanent: true },
      { source: "/podm%C3%ADnky", destination: "/podminky", permanent: true },
    ];
  },
};
export default nextConfig;
