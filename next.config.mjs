/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      // Muita gente escreve com "k", por causa do site Vakinha.
      { source: "/vakinha", destination: "/vaquinha", permanent: false },
    ];
  },
};

export default nextConfig;
