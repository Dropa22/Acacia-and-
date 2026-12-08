import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { INITIAL_AGENTS, INITIAL_PROPERTIES } from '../data/initialPortfolio';
import { auth, googleProvider } from '../lib/firebase';
import {
  checkIsAdmin,
  fetchAgentsFromFirestore,
  fetchPropertiesFromFirestore,
} from '../services/firestoreService';
import type { Agent, Property } from '../types/realEstate';

interface RealEstateContextValue {
  properties: Property[];
  agents: Agent[];
  isLoadingData: boolean;
  isUsingStarterCatalog: boolean;
  dataError: string | null;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  refreshCatalog: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const RealEstateContext = createContext<RealEstateContextValue | undefined>(undefined);

export function RealEstateProvider({ children }: { children: React.ReactNode }) {
  const [properties, setProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isUsingStarterCatalog, setIsUsingStarterCatalog] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const refreshCatalog = useCallback(async () => {
    setIsLoadingData(true);
    setDataError(null);
    try {
      const [liveProps, liveAgents] = await Promise.all([
        fetchPropertiesFromFirestore(),
        fetchAgentsFromFirestore(),
      ]);

      if (liveProps.length > 0 || liveAgents.length > 0) {
        setProperties(liveProps);
        setAgents(liveAgents.length > 0 ? liveAgents : INITIAL_AGENTS);
        setIsUsingStarterCatalog(false);
      } else {
        setProperties(INITIAL_PROPERTIES);
        setAgents(INITIAL_AGENTS);
        setIsUsingStarterCatalog(true);
      }
    } catch (err) {
      console.error(err);
      setDataError('Unable to sync live listings from the database right now.');
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const adminFlag = await checkIsAdmin(
            nextUser.uid,
            nextUser.email,
            nextUser.emailVerified
          );
          setIsAdmin(adminFlag);
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  return (
    <RealEstateContext.Provider
      value={{
        properties,
        agents,
        isLoadingData,
        isUsingStarterCatalog,
        dataError,
        authReady,
        user,
        isAdmin,
        refreshCatalog,
        signInWithGoogle,
        signOutUser,
      }}
    >
      {children}
    </RealEstateContext.Provider>
  );
}

export function useRealEstate(): RealEstateContextValue {
  const ctx = useContext(RealEstateContext);
  if (!ctx) {
    throw new Error('useRealEstate must be used within a RealEstateProvider');
  }
  return ctx;
}
