const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// 웹 글꼴 (assets/fonts)
config.resolver.assetExts.push('woff2');

module.exports = config;
