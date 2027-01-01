const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

const extraBlockList = [
  /[/\\]android[/\\]\.gradle[/\\].*/,
  /[/\\]android[/\\]build[/\\].*/,
  /[/\\]android[/\\]app[/\\]build[/\\].*/,
  /[/\\]android[/\\]app[/\\]\.cxx[/\\].*/,
];

const existingBlockList = config.resolver.blockList;
if (Array.isArray(existingBlockList)) {
  config.resolver.blockList = [...existingBlockList, ...extraBlockList];
} else if (existingBlockList) {
  config.resolver.blockList = [existingBlockList, ...extraBlockList];
} else {
  config.resolver.blockList = extraBlockList;
}

// Keep Metro worker count conservative on Windows to avoid EMFILE on metro-cache.
config.maxWorkers = 2;

module.exports = config;
