import { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId:    'com.madrasa.qasmia',
  appName:  'Qasmia',
  webDir:   'dist',
  // No server.url — app runs from bundled dist files
  // All API calls go directly to Supabase
  android: {
    allowMixedContent: false,
    backgroundColor: '#26346F',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#26346F',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
  },
}

export default config
