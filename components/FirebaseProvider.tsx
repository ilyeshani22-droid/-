import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth } from '../services/firebase';

interface FirebaseContextType {
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  enterAsGuest: () => void;
  isGuest: boolean;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(true);

  const guestUser = {
    uid: 'guest_user',
    displayName: 'زائر محلي',
    email: 'guest@smarthealth.dz',
    photoURL: null,
    emailVerified: false,
    isAnonymous: true,
  } as any as User;

  useEffect(() => {
    // Set user to guest automatically, bypassing google login and sign-on
    localStorage.setItem('is_guest_user', 'true');
    setUser(guestUser);
    setIsGuest(true);
    setLoading(false);
  }, []);

  const login = async () => {
    // Google Sign-In is completely removed
  };

  const enterAsGuest = () => {
    localStorage.setItem('is_guest_user', 'true');
    setIsGuest(true);
    setUser(guestUser);
  };

  const logout = async () => {
    // Reset application state and delete all local data
    localStorage.removeItem('is_guest_user');
    localStorage.removeItem('guest_child_data');
    localStorage.removeItem('guest_growth_records');
    localStorage.removeItem('guest_vaccinations');
    localStorage.removeItem('guest_consultations');
    localStorage.removeItem('guest_appointments');
    localStorage.removeItem('guest_files');
    localStorage.removeItem('dashboard_widgets');
    window.location.reload();
  };

  return (
    <FirebaseContext.Provider value={{ user, loading, login, logout, enterAsGuest, isGuest }}>
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};
