const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  // This box has 24 cores, so Metro would spawn ~23 transform workers.
  // Each one instantiates the flow-parser WASM module for the codegen
  // babel plugin, and with several builds running in parallel they run the
  // host out of memory ("WebAssembly.Instance(): Out of memory" /
  // "JavaScript heap out of memory" while transforming
  // RCTSafeAreaViewNativeComponent). Cap the pool.
  maxWorkers: 2,
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
