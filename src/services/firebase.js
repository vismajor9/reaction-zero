import { getApps, getApp, initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  signOut,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";
let firebaseApp = null;
let auth = null;
let prepPromise = null;
let loginPromise = null;
let logoutPromise = null;
let isLoggingOut = false;

export function getFirebaseApp() {
  if (!firebaseApp) {
    if (getApps().some((app) => app.name === "[DEFAULT]")) {
      firebaseApp = getApp();
    } else {
      const config = {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
        appId: import.meta.env.VITE_FIREBASE_APP_ID,
      };
      const missing = Object.entries(config)
        .filter(([_, v]) => !v)
        .map(([k]) => k);
      if (missing.length) {
        throw new Error(`Firebase 초기화 설정 누락: ${missing.join(", ")}`);
      }
      firebaseApp = initializeApp(config);
    }
  }
  return firebaseApp;
}

export function getAuthInstance() {
  if (!auth) {
    const app = getFirebaseApp();
    auth = getAuth(app);
  }
  return auth;
}

export function prepareAuth() {
  if (prepPromise) return prepPromise;
  prepPromise = (async () => {
    const instance = getAuthInstance();
    await setPersistence(instance, browserLocalPersistence);
    await instance.authStateReady();
    return instance;
  })().catch((err) => {
    prepPromise = null;
    throw err;
  });
  return prepPromise;
}

export function signInAnonymouslyOnce() {
  if (isLoggingOut) {
    return Promise.reject(
      new Error("로그아웃 중 로그인 요청은 지원되지 않습니다."),
    );
  }
  if (loginPromise) return loginPromise;
  loginPromise = (async () => {
    const instance = await prepareAuth();
    if (instance.currentUser) {
      if (instance.currentUser.isAnonymous) {
        return instance.currentUser;
      }
      throw new Error(
        "현재 사용자는 익명이 아닙니다. 명시적 로그아웃이 필요합니다.",
      );
    }
    const credential = await signInAnonymously(instance);
    return credential.user;
  })().finally(() => {
    loginPromise = null;
  });
  return loginPromise;
}
export function onAuthStateChangedListener(callback, errorCallback) {
  const instance = getAuthInstance();
  return onAuthStateChanged(instance, callback, errorCallback);
}

export function getCurrentUserUid() {
  return auth && auth.currentUser ? auth.currentUser.uid : null;
}

export function signOutUser() {
  if (logoutPromise) return logoutPromise;
  isLoggingOut = true;
  logoutPromise = (async () => {
    const instance = getAuthInstance();
    if (loginPromise) {
      try {
        await loginPromise;
      } catch (e) {}
    }
    await signOut(instance);
  })()
    .catch((err) => {
      throw err;
    })
    .finally(() => {
      isLoggingOut = false;
      if (logoutPromise) {
        logoutPromise = null;
      }
    });
  return logoutPromise;
}
export function waitForAuthReady() {
  return prepareAuth();
}
