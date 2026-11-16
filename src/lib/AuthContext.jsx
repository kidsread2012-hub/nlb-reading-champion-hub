import React, { createContext, useContext } from 'react';

// The app runs without logins: every visitor is an anonymous volunteer and
// progress is stored on their own device (see src/services/localProgress.js).
//
// To add logins later (e.g. Supabase Auth, Clerk, Auth0), replace this
// provider with one that exposes the same fields.

const AuthContext = createContext();

const anonymous = {
  user: null,
  isAuthenticated: false,
  isLoadingAuth: false,
  isLoadingPublicSettings: false,
  authError: null,
  appPublicSettings: null,
  authChecked: true,
  logout: () => {},
  navigateToLogin: () => {},
  checkUserAuth: async () => {},
  checkAppState: async () => {},
};

export const AuthProvider = ({ children }) => (
  <AuthContext.Provider value={anonymous}>{children}</AuthContext.Provider>
);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
