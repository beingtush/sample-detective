const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Force Firebase Auth to use the browser bundle instead of the RN one.
// The RN entry point calls initializeAuth at module scope before the
// Firebase app is ready, which crashes in Expo Go.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === "firebase/auth" || moduleName === "@firebase/auth") {
    return context.resolveRequest(context, "@firebase/auth/dist/esm2017/index.js", platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: "./global.css" });
