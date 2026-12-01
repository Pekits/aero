import type { BottomTabNavigationOptions } from 'expo-router/js-tabs';
import type { StackNavigationOptions } from 'expo-router/js-stack';
import { Animated, Easing } from 'react-native';

/**
 * Aero's motion language: calm and short. Nothing bounces; screens drift in like air.
 * Built on the JS navigators so the same transitions run on iOS, Android and web.
 */

type TabInterpolator = NonNullable<BottomTabNavigationOptions['sceneStyleInterpolator']>;
type CardInterpolator = NonNullable<StackNavigationOptions['cardStyleInterpolator']>;
type Spec = NonNullable<StackNavigationOptions['transitionSpec']>['open'];

const easeOut = Easing.bezier(0.22, 1, 0.36, 1);

/* ---------- Tabs: soft cross-fade with a slight drift towards the direction of travel ---------- */

const forSoftShift: TabInterpolator = ({ current }) => ({
  sceneStyle: {
    opacity: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }),
    transform: [{ translateX: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [-28, 0, 28] }) }],
  },
});

export const tabTransition: Pick<BottomTabNavigationOptions, 'sceneStyleInterpolator' | 'transitionSpec'> = {
  sceneStyleInterpolator: forSoftShift,
  transitionSpec: { animation: 'timing', config: { duration: 260, easing: easeOut } },
};

/* ---------- Stack ---------- */

const open: Spec = { animation: 'timing', config: { duration: 380, easing: easeOut } };
const close: Spec = { animation: 'timing', config: { duration: 260, easing: Easing.bezier(0.4, 0, 0.6, 1) } };

/** Pages (settings, lessons): slide in from the side while the page behind recedes slightly. */
const forPage: CardInterpolator = ({ current, next, layouts }) => {
  const w = layouts.screen.width;
  const translateX = Animated.add(
    current.progress.interpolate({ inputRange: [0, 1], outputRange: [w * 0.35, 0], extrapolate: 'clamp' }),
    next ? next.progress.interpolate({ inputRange: [0, 1], outputRange: [0, -w * 0.08], extrapolate: 'clamp' }) : 0,
  );
  return {
    cardStyle: {
      opacity: current.progress.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] }),
      transform: [{ translateX }],
    },
    overlayStyle: { opacity: current.progress.interpolate({ inputRange: [0, 1], outputRange: [0, 0.08] }) },
  };
};

/** Sheets (log an urge, relapse): rise from below; the screen behind dims and settles back. */
const forSheet: CardInterpolator = ({ current, next, layouts }) => ({
  cardStyle: {
    transform: [
      { translateY: current.progress.interpolate({ inputRange: [0, 1], outputRange: [layouts.screen.height, 0], extrapolate: 'clamp' }) },
      { scale: next ? next.progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0.96], extrapolate: 'clamp' }) : 1 },
    ],
  },
  overlayStyle: { opacity: current.progress.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] }) },
});

/** SOS: a slow "breath in" — fades up from slightly larger, like stepping into a quiet room. */
const forBreath: CardInterpolator = ({ current }) => ({
  cardStyle: {
    opacity: current.progress,
    transform: [{ scale: current.progress.interpolate({ inputRange: [0, 1], outputRange: [1.06, 1], extrapolate: 'clamp' }) }],
  },
});

/** Plain cross-fade (onboarding ↔ app). */
const forFade: CardInterpolator = ({ current }) => ({ cardStyle: { opacity: current.progress } });

export const pageTransition: StackNavigationOptions = {
  animation: 'default', // the JS stack disables animations on web unless asked
  cardStyleInterpolator: forPage,
  transitionSpec: { open, close },
  gestureDirection: 'horizontal',
  cardOverlayEnabled: true,
};

export const sheetTransition: StackNavigationOptions = {
  animation: 'default', // the JS stack disables animations on web unless asked
  presentation: 'modal',
  cardStyleInterpolator: forSheet,
  transitionSpec: { open: { animation: 'timing', config: { duration: 420, easing: easeOut } }, close },
  gestureDirection: 'vertical',
  cardOverlayEnabled: true,
};

export const breathTransition: StackNavigationOptions = {
  animation: 'default', // the JS stack disables animations on web unless asked
  presentation: 'modal',
  cardStyleInterpolator: forBreath,
  transitionSpec: { open: { animation: 'timing', config: { duration: 520, easing: easeOut } }, close },
  gestureEnabled: false,
};

export const fadeTransition: StackNavigationOptions = {
  animation: 'default', // the JS stack disables animations on web unless asked
  cardStyleInterpolator: forFade,
  transitionSpec: { open: { animation: 'timing', config: { duration: 420, easing: easeOut } }, close },
  gestureEnabled: false,
};
