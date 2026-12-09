import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { loginApi, meApi, savePushToken } from '../services/api';
import { registerForPushNotificationsAsync } from '../utils/notifications';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [puskesmas, setPuskesmas] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const res = await meApi();
    setUser(res.data.user);
    if (res.data.puskesmas) setPuskesmas(res.data.puskesmas);
    return res.data.user;
  };

  useEffect(() => {
    (async () => {
      const start = Date.now();
      const token = await SecureStore.getItemAsync('token');
      if (token) {
        try {
          await refreshUser();
        } catch (e) {
          await SecureStore.deleteItemAsync('token');
        }
      }
      const elapsed = Date.now() - start;
      const wait = Math.max(0, 900 - elapsed);
      setTimeout(() => setLoading(false), wait);
    })();
  }, []);

  const login = async (email, password) => {
    const res = await loginApi(email, password);
    await SecureStore.setItemAsync('token', res.data.token);
    setUser(res.data.user);

    const pushToken = await registerForPushNotificationsAsync();
    if (pushToken) {
      try {
        await savePushToken(pushToken);
      } catch (e) {}
    }
    return res.data.user;
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('token');
    setUser(null);
    setPuskesmas(null);
  };

  return (
    <AuthContext.Provider value={{ user, puskesmas, loading, login, logout, refreshUser, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
