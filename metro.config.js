const { getDefaultConfig } = require('expo/metro-config');

// In some constrained Linux environments, Metro can hit the inotify watch limit
// by trying to watch large third-party bundles inside node_modules.
// This blockList avoids watching the React Native debugger frontend assets.
const config = getDefaultConfig(__dirname);

config.resolver.blockList = /.*\/node_modules\/@react-native\/debugger-frontend\/dist\/.*/;

module.exports = config;
