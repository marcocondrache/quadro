import type { NextConfig } from "next";

const config: NextConfig = {
  // Every page reads Home Assistant in the browser, so the build is plain files.
  output: "export",
  reactCompiler: true,
  // `next dev` would otherwise rewrite AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
