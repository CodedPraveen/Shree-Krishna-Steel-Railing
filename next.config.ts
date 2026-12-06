import type { NextConfig } from "next";
const projectUrls = [
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_URL,
];
const nextConfig: NextConfig = {
  images: {
    remotePatterns: projectUrls.flatMap((value) => {
      if (!value) return [];
      const url = new URL(value);
      return [
        new URL("/storage/v1/object/public/homepage-photos/**", url),
        {
          protocol:
            url.protocol === "http:" ? ("http" as const) : ("https" as const),
          hostname: url.hostname,
          port: url.port,
          pathname: "/storage/v1/object/sign/homepage-photos/**",
        },
      ];
    }),
  },
};

export default nextConfig;
