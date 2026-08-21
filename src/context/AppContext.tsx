import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as storage from '../storage/appStorage';
import { computeBodyMetrics, computeFitnessLevel } from '../utils/metrics';
import { generateProgram } from '../utils/programGenerator';
import { CompletedSession, FitnessProgram, UserProfile } from '../types';

interface AppContextValue {
  loading: boolean;
  profile: UserProfile | null;
  program: FitnessProgram | null;
  history: CompletedSession[];
  createProfileAndProgram: (profile: UserProfile) => Promise<void>;
  updateProfile: (profile: UserProfile) => Promise<void>;
  completeSession: (entry: CompletedSession) => Promise<void>;
  resetApp: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [program, setProgram] = useState<FitnessProgram | null>(null);
  const [history, setHistory] = useState<CompletedSession[]>([]);

  useEffect(() => {
    (async () => {
      const [p, prog, hist] = await Promise.all([
        storage.loadProfile(),
        storage.loadProgram(),
        storage.loadHistory(),
      ]);
      setProfile(p);
      setProgram(prog);
      setHistory(hist);
      setLoading(false);
    })();
  }, []);

  const createProfileAndProgram = useCallback(async (newProfile: UserProfile) => {
    const metrics = computeBodyMetrics(newProfile);
    const level = computeFitnessLevel(newProfile, metrics);
    const newProgram = generateProgram(newProfile, level);
    await storage.saveProfile(newProfile);
    await storage.saveProgram(newProgram);
    setProfile(newProfile);
    setProgram(newProgram);
  }, []);

  const updateProfile = useCallback(async (updated: UserProfile) => {
    const metrics = computeBodyMetrics(updated);
    const level = computeFitnessLevel(updated, metrics);
    const newProgram = generateProgram(updated, level);
    await storage.saveProfile(updated);
    await storage.saveProgram(newProgram);
    setProfile(updated);
    setProgram(newProgram);
  }, []);

  const completeSession = useCallback(async (entry: CompletedSession) => {
    const next = await storage.addCompletedSession(entry);
    setHistory(next);
  }, []);

  const resetApp = useCallback(async () => {
    await storage.clearAll();
    setProfile(null);
    setProgram(null);
    setHistory([]);
  }, []);

  const value = useMemo(
    () => ({ loading, profile, program, history, createProfileAndProgram, updateProfile, completeSession, resetApp }),
    [loading, profile, program, history, createProfileAndProgram, updateProfile, completeSession, resetApp],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp doit être utilisé dans un AppProvider');
  return ctx;
}
