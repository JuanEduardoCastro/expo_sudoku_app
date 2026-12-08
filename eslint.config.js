// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  },
  {
    // Jest mocks and tests run with `jest` as a global
    files: ["__mocks__/**", "__test__/**"],
    languageOptions: {
      globals: { jest: "readonly" },
    },
  },
]);
