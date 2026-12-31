import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.drivingquestions.theory',
  appName: 'Driving Theory',
  webDir: 'dist',
  plugins: {
    SystemBars: { insetsHandling: 'css', style: 'LIGHT' },
    // ההתחברות עצמה נשמרת ב-SDK של JavaScript, אותו קוד כמו באתר
    FirebaseAuthentication: { skipNativeAuth: true, providers: ['google.com'] },
  },
}

export default config
