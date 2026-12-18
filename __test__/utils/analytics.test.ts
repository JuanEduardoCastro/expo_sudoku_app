jest.mock("@/store/dbServices", () => ({
  settingsService: { get: jest.fn(), set: jest.fn() },
}));
jest.mock("@sentry/react-native", () => ({ captureException: jest.fn() }));

type AnalyticsModule = typeof import("@/utils/analytics");

function load() {
  jest.resetModules();
  const analytics: AnalyticsModule = require("@/utils/analytics");
  const { Mixpanel } = require("mixpanel-react-native");
  const { settingsService } = require("@/store/dbServices");
  const instance = () => Mixpanel.mock.results[0]?.value;
  return { analytics, Mixpanel, settingsService, instance };
}

describe("analytics", () => {
  it("does nothing without a token", async () => {
    const { analytics, Mixpanel } = load();
    await analytics.initAnalytics("");
    analytics.track("hint_used", { mode: "level", level: 1, clues_left: 2 });
    expect(Mixpanel).not.toHaveBeenCalled();
  });

  it("starts opted out, in the EU, without IP geolocation", async () => {
    const { analytics, Mixpanel, settingsService, instance } = load();
    settingsService.get.mockResolvedValue(null);
    await analytics.initAnalytics("test-token");

    expect(Mixpanel).toHaveBeenCalledWith("test-token", false);
    expect(instance().init).toHaveBeenCalledWith(
      true,
      expect.objectContaining({ app_version: expect.any(String) }),
      "https://api-eu.mixpanel.com",
    );
    expect(instance().setUseIpAddressForGeolocation).toHaveBeenCalledWith(false);
    expect(instance().optInTracking).not.toHaveBeenCalled();
  });

  it("opts in on start when consent was granted", async () => {
    const { analytics, settingsService, instance } = load();
    settingsService.get.mockResolvedValue("granted");
    await analytics.initAnalytics("test-token");
    expect(instance().optInTracking).toHaveBeenCalledTimes(1);
  });

  it("ignores unknown stored values", async () => {
    const { analytics, settingsService } = load();
    settingsService.get.mockResolvedValue("yes");
    expect(await analytics.getStoredConsent()).toBeNull();
  });

  it("saves the choice and opts out when consent is withdrawn", async () => {
    const { analytics, settingsService, instance } = load();
    settingsService.get.mockResolvedValue("granted");
    await analytics.initAnalytics("test-token");
    instance().hasOptedOutTracking.mockResolvedValue(false); // currently opted in

    await analytics.saveAnalyticsConsent("denied");

    expect(settingsService.set).toHaveBeenCalledWith("analyticsConsent", "denied");
    expect(instance().optOutTracking).toHaveBeenCalledTimes(1);
  });

  it("adds the current language to every event", async () => {
    const { analytics, settingsService, instance } = load();
    settingsService.get.mockResolvedValue(null);
    await analytics.initAnalytics("test-token");

    analytics.track("game_started", { level: 2, resumed: false });

    expect(instance().track).toHaveBeenCalledWith("game_started", {
      level: 2,
      resumed: false,
      language: "en",
    });
  });
});
