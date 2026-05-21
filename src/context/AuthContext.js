import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { io } from 'socket.io-client';
import api, { BASE_URL } from '../config/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]                 = useState(null);
  const [token, setToken]               = useState(null);
  const [loading, setLoading]           = useState(true); // true while restoring session
  const [hasSeenOnboarding, setHasSeen] = useState(false);
  const [unreadCount, setUnreadCount]   = useState(0);
  const socketRef                       = useRef(null);

  // ── Restore session on app boot ──────────────────────────────────────────
  useEffect(() => {
    restoreSession();
  }, []);

  const restoreSession = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('bookswap_token');
      const storedUser  = await AsyncStorage.getItem('bookswap_user');
      const onboarded   = await AsyncStorage.getItem('bookswap_onboarded');
      
      if (onboarded === 'true') {
        setHasSeen(true);
      }

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        connectSocket(JSON.parse(storedUser)._id);
        fetchUnreadCount();
      }
    } catch (err) {
      console.warn('Session restore error:', err);
    } finally {
      setLoading(false);
    }
  };

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem('bookswap_onboarded', 'true');
      setHasSeen(true);
    } catch (err) {
      console.warn('Onboarding save error:', err);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/api/chat/conversations');
      const totalUnread = res.data.reduce((acc, curr) => acc + (curr.unreadCount || 0), 0);
      setUnreadCount(totalUnread);
    } catch (err) {
      console.warn('Failed to fetch unread count:', err.message);
    }
  };

  // ── Socket management ────────────────────────────────────────────────────
  const connectSocket = (userId) => {
    if (socketRef.current?.connected) return;
    const socket = io(BASE_URL, { transports: ['websocket'] });
    socket.on('connect', () => {
      socket.emit('join_room', userId);
    });
    
    // Global listener for unread messages
    socket.on('receive_message', (msg) => {
      // If we receive a message and we are the receiver, increment unread count globally
      // (The chat room will decrease this when opened)
      if (msg.receiver === userId) {
        setUnreadCount(prev => prev + 1);
      }
    });

    socketRef.current = socket;
  };

  const disconnectSocket = () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
  };

  // ── Login ────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const res = await api.post('/api/auth/login', { email, password });
    const { token: newToken, ...userData } = res.data;

    await AsyncStorage.setItem('bookswap_token', newToken);
    await AsyncStorage.setItem('bookswap_user', JSON.stringify(userData));

    setToken(newToken);
    setUser(userData);
    connectSocket(userData._id);
    fetchUnreadCount();

    return res.data;
  };

  // ── Authenticate (direct state update) ──────────────────────────────────
  const authenticate = async (newToken, userData) => {
    await AsyncStorage.setItem('bookswap_token', newToken);
    await AsyncStorage.setItem('bookswap_user', JSON.stringify(userData));

    setToken(newToken);
    setUser(userData);
    connectSocket(userData._id);
    fetchUnreadCount();
  };

  // ── Logout ───────────────────────────────────────────────────────────────
  const logout = async () => {
    await AsyncStorage.removeItem('bookswap_token');
    await AsyncStorage.removeItem('bookswap_user');
    setToken(null);
    setUser(null);
    disconnectSocket();
  };

  // ── Update local user state (after profile edit) ─────────────────────────
  const updateUser = async (updatedUser) => {
    setUser(updatedUser);
    await AsyncStorage.setItem('bookswap_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoggedIn: !!token,
        loading,
        hasSeenOnboarding,
        socket: socketRef,
        login,
        logout,
        authenticate,
        updateUser,
        completeOnboarding,
        unreadCount,
        setUnreadCount,
        fetchUnreadCount
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
