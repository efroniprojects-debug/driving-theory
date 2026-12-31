import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.drivingquestions.theory',
  appName: 'תיאוריה בדרך',
  webDir: 'dist',
  plugins: {
    SystemBars: { insetsHandling: 'css', style: 'LIGHT' },
  },
}

export default config
