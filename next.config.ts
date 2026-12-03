import type { NextConfig } from "next";
import { homeContent } from "./src/content/home";
import { assertProductionContentReady, shouldEnforceLaunchGuard } from "./src/content/launch-guard";

if (shouldEnforceLaunchGuard()) assertProductionContentReady(homeContent);

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
