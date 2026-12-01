// Extends app.json. EXPO_BASE_URL lets the web build live under a sub-path,
// e.g. EXPO_BASE_URL=/aero for https://<user>.github.io/aero/ (see scripts/build-pages.mjs).
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
