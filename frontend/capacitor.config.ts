import { CapacitorConfig } from '@capacitor/cli'

// Production backend URL (Railway deployment)
// Update VITE_API_URL in frontend build if backend URL changes
const BACKEND_URL = 'https://qasmia-production.up.railway.app'

const config: CapacitorConfig = {
  appId:    'com.madrasa.qasmia',
  appName:  'Qasmia',
  webDir:   'dist',
  server: {
    url: BACKEND_URL,
    cleartext: false,
  },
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
