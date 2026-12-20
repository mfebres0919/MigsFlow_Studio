import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Website templates are drawn with plain <img> tags, not next/image:
    // a customer's finished website runs without Next.js, and their photos
    // are uploads, not files in this project (CLAUDE.md, Section 3).
    files: ["templates/**", "components/editor/fields/ImageField.tsx", "components/dashboard/MediaContent.tsx", "components/dashboard/WebsiteThumbnail.tsx"],
    rules: { "@next/next/no-img-element": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Customer website templates copied in as-is (hand-written HTML sites and
    // their third-party libraries, e.g. lenis.min.js), not Studio's own code.
    "public/site-templates/**",
  ]),
]);

export default eslintConfig;
