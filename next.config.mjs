/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return [
      { source: "/camp", destination: "/tabor", permanent: true },
      { source: "/akce", destination: "/treninky", permanent: true },
      { source: "/show", destination: "/vystoupeni", permanent: true },
      { source: "/podm%C3%ADnky", destination: "/podminky", permanent: true },
    ];
  },
};
export default nextConfig;
