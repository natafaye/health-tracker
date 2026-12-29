import { getApp, getApps, initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const requiredEnvironmentVariables = [
    ["VITE_FIREBASE_API_KEY", firebaseConfig.apiKey],
    ["VITE_FIREBASE_AUTH_DOMAIN", firebaseConfig.authDomain],
    ["VITE_FIREBASE_PROJECT_ID", firebaseConfig.projectId],
    ["VITE_FIREBASE_APP_ID", firebaseConfig.appId],
] as const

const missingConfig = requiredEnvironmentVariables
    .filter(([, value]) => !value)
    .map(([name]) => name)

export const firebaseConfigError = missingConfig.length
    ? `Firebase is not configured. Set ${missingConfig.join(", ")} in .env.local.`
    : null

export const firebaseApp = firebaseConfigError
    ? null
    : getApps().length ? getApp() : initializeApp(firebaseConfig)

export const auth = firebaseApp ? getAuth(firebaseApp) : null
