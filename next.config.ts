import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ma'lumotlar har so'rovda bazadan o'qiladi (bronlar, holatlar), shuning uchun
  // Cache Components o'chirilgan va sahifalar dinamik render qilinadi.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
