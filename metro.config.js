const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

const extraBlockList = [
  /[/\\]admin-panel[/\\].*/,
  /[/\\]android[/\\].*/,
  /[/\\]\.expo-export-check[/\\].*/,
];

const existingBlockList = config.resolver.blockList;
if (Array.isArray(existingBlockList)) {
  config.resolver.blockList = [...existingBlockList, ...extraBlockList];
} else if (existingBlockList) {
  config.resolver.blockList = [existingBlockList, ...extraBlockList];
} else {
  config.resolver.blockList = extraBlockList;
}

// Keep Metro worker count to 1 on Windows to prevent EMFILE file-handle exhaustion.
config.maxWorkers = 1;

module.exports = config;
