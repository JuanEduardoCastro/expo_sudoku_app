const { useReducedMotion } = require("react-native-reanimated");

const mockLayoutAnimation = () => {
  const builder = {};
  const methods = ["duration", "delay", "easing", "springify", "damping"];
  methods.forEach((method) => {
    builder[method] = () => builder;
  });
  return builder;
};
module.exports = {
  __esModule: true,
  default: {
    createAnimatedComponent: (component) => component,
    View: require("react-native").View,
    Text: require("react-native").Text,
    ScrollView: require("react-native").ScrollView,
    Image: require("react-native").Image,
  },
  Easing: {
    in: jest.fn((x) => x),
    out: jest.fn((x) => x),
    inOut: jest.fn((x) => x),
    quad: jest.fn(),
    cubic: jest.fn(),
  },
  // useSharedValue: jest.fn((init) => ({ value: init })),
  useSharedValue: jest.fn((init) => {
    const sv = { value: init };
    sv.get = () => sv.value;
    sv.set = (v) => {
      sv.value = typeof v === "function" ? v(sv.value) : v;
    };
    return sv;
  }),
  useAnimatedStyle: jest.fn((fn) => ({})),
  useReducedMotion: jest.fn(() => false),
  withTiming: jest.fn((toValue) => toValue),
  withRepeat: jest.fn((animation) => animation),
  withSequence: jest.fn((...args) => args[0]),
  withDelay: jest.fn((_delay, animation) => animation),
  createAnimatedComponent: (component) => component,
  FadeIn: mockLayoutAnimation(),
  FadeOut: mockLayoutAnimation(),
  LinearTransition: mockLayoutAnimation(),
};
