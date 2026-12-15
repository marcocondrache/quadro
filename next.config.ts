import type { NextConfig } from "next";

const config: NextConfig = {
  // Every page reads Home Assistant in the browser, so the build is plain files.
  output: "export",
  reactCompiler: true,
  // `next dev` would otherwise rewrite AGENTS.md.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // A panel stays open for hours: by default, a tap waits for the network after 5 minutes.
    staleTimes: { static: 24 * 60 * 60 },
    turbopackRustReactCompiler: true,
  },
};

export default config;
