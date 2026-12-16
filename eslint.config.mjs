import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const jsConfig = nextVitals
  .filter((config) => config.name !== "next/typescript")
  .map((config) => {
    if (config.name !== "next") return config;

    const { parser, ...restLanguageOptions } = config.languageOptions || {};

    return {
      ...config,
      languageOptions: {
        ...restLanguageOptions,
        parserOptions: {
          ...(restLanguageOptions.parserOptions || {}),
          ecmaVersion: "latest",
          sourceType: "module",
          ecmaFeatures: { jsx: true },
        },
      },
    };
  });

export default defineConfig([
  ...jsConfig,
  globalIgnores([".next/**", "out/**", "build/**", "node_modules/**"]),
]);
