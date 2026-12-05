import AsyncStorage from '@react-native-async-storage/async-storage';
import { JobPost } from '../types/job';

const API_URL_KEY = 'jobportal_api_base_url';
const SAVED_JOBS_KEY = 'jobportal_saved_jobs';

export async function loadSavedApiUrl(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(API_URL_KEY);
  } catch {
    return null;
  }
}

export async function saveApiUrl(url: string): Promise<void> {
  try {
    await AsyncStorage.setItem(API_URL_KEY, url);
  } catch {
    // Ignore persistence failure on restricted storage
  }
}

export async function loadSavedJobs(): Promise<JobPost[]> {
  try {
    const raw = await AsyncStorage.getItem(SAVED_JOBS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveSavedJobs(jobs: JobPost[]): Promise<void> {
  try {
    await AsyncStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(jobs));
  } catch {
    // Ignore persistence failure
  }
}
