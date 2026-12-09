import type { NextConfig } from "next";

// GitHub Pages deploy (set by the CI/CD workflow): static export under /<repo-name>
const isGithubPages = process.env.GITHUB_PAGES === "true";
const repoName = "std-supabase";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(isGithubPages
    ? {
        output: "export",
        basePath: `/${repoName}`,
        assetPrefix: `/${repoName}/`,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
