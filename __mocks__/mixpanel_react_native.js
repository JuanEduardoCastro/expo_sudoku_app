const createInstance = () => ({
  init: jest.fn(() => Promise.resolve()),
  track: jest.fn(),
  setUseIpAddressForGeolocation: jest.fn(),
  setLoggingEnabled: jest.fn(),
  hasOptedOutTracking: jest.fn(() => Promise.resolve(true)),
  optInTracking: jest.fn(),
  optOutTracking: jest.fn(),
  getDistinctId: jest.fn(() => Promise.resolve("test-distinct-id")),
});

module.exports = {
  __esModule: true,
  Mixpanel: jest.fn(() => createInstance()),
};
