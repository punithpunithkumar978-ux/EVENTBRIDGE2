import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  checkIsAdminRecord,
  createAccountRegistry,
  getAccountRegistry,
  getIndividualPrivateInfo,
  getIndividualProfile,
  getOrganizationByOwner,
  getOrganizationPrivateInfo,
} from '../services/firestoreService';
import {
  AccountRegistry,
  AccountType,
  OrganizationPrivateInfo,
  OrganizationProfile,
  UserPrivateInfo,
  UserPublicProfile,
} from '../types/domain';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  registry: AccountRegistry | null;
  individualProfile: UserPublicProfile | null;
  individualPrivate: UserPrivateInfo | null;
  organizationProfile: OrganizationProfile | null;
  organizationPrivate: OrganizationPrivateInfo | null;
  isAdmin: boolean;
  loadingAccount: boolean;
  signInWithGoogle: (intendedTrack?: AccountType) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, track: AccountType) => Promise<void>;
  lockAccountTrack: (track: AccountType) => Promise<void>;
  refreshAccountData: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const BOOTSTRAP_ADMIN_EMAIL = 'pppppunithkumar978@gmail.com';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [registry, setRegistry] = useState<AccountRegistry | null>(null);
  const [individualProfile, setIndividualProfile] = useState<UserPublicProfile | null>(null);
  const [individualPrivate, setIndividualPrivate] = useState<UserPrivateInfo | null>(null);
  const [organizationProfile, setOrganizationProfile] = useState<OrganizationProfile | null>(null);
  const [organizationPrivate, setOrganizationPrivate] = useState<OrganizationPrivateInfo | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingAccount, setLoadingAccount] = useState(false);

  const loadAccountState = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setRegistry(null);
      setIndividualProfile(null);
      setIndividualPrivate(null);
      setOrganizationProfile(null);
      setOrganizationPrivate(null);
      setIsAdmin(false);
      return;
    }

    setLoadingAccount(true);
    try {
      const [reg, adminDocExists] = await Promise.all([
        getAccountRegistry(firebaseUser.uid),
        checkIsAdminRecord(firebaseUser.uid),
      ]);

      const adminEligible =
        Boolean(firebaseUser.emailVerified) &&
        (firebaseUser.email === BOOTSTRAP_ADMIN_EMAIL || adminDocExists);
      setIsAdmin(adminEligible);
      setRegistry(reg);

      if (reg?.accountType === 'individual') {
        const [pub, priv] = await Promise.all([
          getIndividualProfile(firebaseUser.uid),
          getIndividualPrivateInfo(firebaseUser.uid),
        ]);
        setIndividualProfile(pub);
        setIndividualPrivate(priv);
        setOrganizationProfile(null);
        setOrganizationPrivate(null);
      } else if (reg?.accountType === 'organization') {
        const org = await getOrganizationByOwner(firebaseUser.uid);
        setOrganizationProfile(org);
        if (org) {
          const orgPriv = await getOrganizationPrivateInfo(org.id);
          setOrganizationPrivate(orgPriv);
        } else {
          setOrganizationPrivate(null);
        }
        setIndividualProfile(null);
        setIndividualPrivate(null);
      } else {
        setIndividualProfile(null);
        setIndividualPrivate(null);
        setOrganizationProfile(null);
        setOrganizationPrivate(null);
      }
    } finally {
      setLoadingAccount(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      await loadAccountState(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadAccountState]);

  const signInWithGoogle = async (intendedTrack?: AccountType) => {
    const credential = await signInWithPopup(auth, googleProvider);
    const uid = credential.user.uid;
    const existing = await getAccountRegistry(uid);
    if (!existing && intendedTrack) {
      await createAccountRegistry(uid, intendedTrack);
    }
    await loadAccountState(credential.user);
  };

  const signInWithEmail = async (email: string, password: string) => {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    await loadAccountState(credential.user);
  };

  const signUpWithEmail = async (email: string, password: string, track: AccountType) => {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    try {
      await sendEmailVerification(credential.user);
    } catch {
      // Non-fatal if verification email rate-limited
    }
    if (credential.user.emailVerified) {
      await createAccountRegistry(credential.user.uid, track);
    }
    await loadAccountState(credential.user);
  };

  const lockAccountTrack = async (track: AccountType) => {
    if (!user) return;
    await createAccountRegistry(user.uid, track);
    await loadAccountState(user);
  };

  const refreshAccountData = async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
    }
    await loadAccountState(auth.currentUser);
  };

  const logout = async () => {
    await signOut(auth);
    await loadAccountState(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        registry,
        individualProfile,
        individualPrivate,
        organizationProfile,
        organizationPrivate,
        isAdmin,
        loadingAccount,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        lockAccountTrack,
        refreshAccountData,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
