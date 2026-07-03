import { DefaultTheme } from "@react-navigation/native";

export const colors = {
  cream: "#FFF8EE",
  paper: "#F8EAD8",
  ink: "#2B211B",
  muted: "#75675D",
  berry: "#A93135",
  amber: "#D89A2B",
  green: "#2F6F52",
  leaf: "#DCE8D0",
  line: "#E6D4BD",
  white: "#FFFFFF"
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32
};

export const typography = {
  title: 32,
  heading: 24,
  subheading: 19,
  body: 17,
  small: 14
};

export const fonts = {
  brand: "PlaywriteDEGrund-Regular"
};

export const elevations = {
  level1: {
    shadowColor: "#2B211B",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1
  },
  level2: {
    shadowColor: "#2B211B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 3
  },
  level3: {
    shadowColor: "#2B211B",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 22,
    elevation: 6
  }
};

export const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.cream,
    card: colors.cream,
    text: colors.ink,
    primary: colors.berry,
    border: colors.line
  }
};
