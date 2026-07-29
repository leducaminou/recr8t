// eslint-config-next v16+ exports a flat config array directly — use it as-is.
// We append one override to disable the false-positive "missing-root-layout-tags"
// triggered by the next-intl pattern where [locale]/layout.tsx is the effective root.
import nextConfig from "eslint-config-next";

export default [
  ...nextConfig,
  {
    rules: {
      "@next/next/missing-root-layout-tags": "off",
    },
  },
];
