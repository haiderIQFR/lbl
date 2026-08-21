import AsyncStorage from '@react-native-async-storage/async-storage';
import { CompletedSession, FitnessProgram, UserProfile } from '../types';

const KEYS = {
  profile: '@reprise_sport/profile',
  program: '@reprise_sport/program',
  history: '@reprise_sport/history',
};

export async function saveProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEYS.profile, JSON.stringify(profile));
}

export async function loadProfile(): Promise<UserProfile | null> {
  const raw = await AsyncStorage.getItem(KEYS.profile);
  return raw ? (JSON.parse(raw) as UserProfile) : null;
}

export async function saveProgram(program: FitnessProgram): Promise<void> {
  await AsyncStorage.setItem(KEYS.program, JSON.stringify(program));
}

export async function loadProgram(): Promise<FitnessProgram | null> {
  const raw = await AsyncStorage.getItem(KEYS.program);
  return raw ? (JSON.parse(raw) as FitnessProgram) : null;
}

export async function loadHistory(): Promise<CompletedSession[]> {
  const raw = await AsyncStorage.getItem(KEYS.history);
  return raw ? (JSON.parse(raw) as CompletedSession[]) : [];
}

export async function addCompletedSession(entry: CompletedSession): Promise<CompletedSession[]> {
  const history = await loadHistory();
  const next = [...history, entry];
  await AsyncStorage.setItem(KEYS.history, JSON.stringify(next));
  return next;
}

export async function clearAll(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.profile, KEYS.program, KEYS.history]);
}
