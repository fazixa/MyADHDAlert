const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

const webStub = path.resolve(__dirname, 'lib/expo-notifications-web-stub.js');

const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web') {
    // Redirect the expo-notifications package itself to a no-op stub
    if (moduleName === 'expo-notifications') {
      return { filePath: webStub, type: 'sourceFile' };
    }
    // Also stub any internal imports coming from within expo-notifications
    if (context.originModulePath.includes('expo-notifications')) {
      return { type: 'empty' };
    }
  }
  return originalResolveRequest
    ? originalResolveRequest(context, moduleName, platform)
    : context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
