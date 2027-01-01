const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Anchor blockList patterns strictly to project root subdirectories so
// nested node_modules folders named "android" (e.g. expo-symbols/build/android)
// are never excluded.
const rootDirsToIgnore = [
  path.join(__dirname, 'admin-panel'),
  path.join(__dirname, 'android'),
  path.join(__dirname, '.expo-export-check'),
  path.join(__dirname, '.expo-android-check'),
];

const extraBlockList = rootDirsToIgnore.map(
  (dir) => new RegExp(`^${escapeRegex(dir)}[/\\\\].*`)
);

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
