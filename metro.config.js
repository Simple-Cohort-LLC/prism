const { getDefaultConfig } = require("@expo/metro-config");

const config = getDefaultConfig(__dirname);

config.resolver.alias = {
  ...config.resolver.alias,
  stream: "stream-browserify",
  events: "events",
  util: "util",
  crypto: "crypto-browserify",
};

config.resolver.resolverMainFields = ["react-native", "browser", "main"];

module.exports = config;
