import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import AuthService from '../services/AuthService';
import UserService from '../services/UserService';

const AuthContext = createContext(null);

function loadStoredUser() {
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser);

  useEffect(() => {
    if (!user?.userId || user.memberId) return undefined;

    let cancelled = false;

    UserService.viewUser(user.userId)
      .then((data) => {
        if (cancelled || !data.user?.memberId) return;
        setUser((prev) => {
          if (!prev) return prev;
          const updated = { ...prev, memberId: data.user.memberId };
          localStorage.setItem('user', JSON.stringify(updated));
          return updated;
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [user?.userId, user?.memberId]);

  const login = useCallback(async (credentials) => {
    const data = await AuthService.login(credentials);
    const userData = {
      userId: data.userId,
      memberId: data.memberId,
      emailId: data.emailId,
      firstName: data.firstName,
      lastName: data.lastName,
    };
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    return data;
  }, []);

  const register = useCallback(async (credentials) => {
    return AuthService.register(credentials);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      const updated = { ...prev, ...updates };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const value = useMemo(
    () => ({ user, login, register, logout, updateUser, isAuthenticated: !!user }),
    [user, login, register, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
