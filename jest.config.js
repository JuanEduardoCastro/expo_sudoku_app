module.exports = {
  preset: "jest-expo",
  testTimeout: 20000,
  testMatch: ["**/__test__/**/*.test.ts", "**/__test__/**/*.test.tsx"],
  setupFiles: ["<rootDir>/i18n/index.ts"],
  moduleNameMapper: {
    "@/hooks/useStyles": "<rootDir>/__mocks__/useStyles.ts",
    "@/context/ColorModeContext": "<rootDir>/__mocks__/ColorModeContext.ts",
    "expo-audio": "<rootDir>/__mocks__/expo_audio.js",
    "^@/(.*)$": "<rootDir>/$1",
    "react-native-reanimated": "<rootDir>/__mocks__/react-native-reanimated.js",
    "^expo-localization$": "<rootDir>/__mocks__/expo_localization.js",
    "^mixpanel-react-native$": "<rootDir>/__mocks__/mixpanel_react_native.js",
  },
};
