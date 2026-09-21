import { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.megamall.sgeede",
  appName: "Megamall",
  webDir: "dist",
  server: {
    androidScheme: "https",
  },
  plugins: {
    FirebaseMessaging: {
      presentationOptions: ["badge", "sound", "alert"],
    },
  },
};

export default config;
