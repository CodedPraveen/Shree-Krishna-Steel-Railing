export const messages = {
  en: {
    brand: "SteelRail Partner Platform",
    loginTitle: "Sign in securely",
    loginIntro: "Use your registered mobile number to receive a one-time code.",
    mobileLabel: "Mobile number",
    sendCode: "Send OTP",
    verifyCode: "Verify OTP",
    otpLabel: "One-time code",
    contactShop: "If this number is registered, you will receive an OTP. Otherwise, contact the shop.",
    dashboard: "Dashboard",
    logout: "Log out",
    users: "User management",
    foundation: "Phase 1 foundation",
  },
} as const;

export const t = (key: keyof typeof messages.en, locale: keyof typeof messages = "en") => messages[locale][key];
