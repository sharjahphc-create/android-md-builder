export interface ParsedTomlInfo {
  detectedLibraries: string[];
  kotlinVersion?: string;
}

export function parseLibsVersionsToml(toml: string): ParsedTomlInfo {
  const detectedLibraries: string[] = [];
  const lower = toml.toLowerCase();

  const checks: Array<[string, string]> = [
    ['compose', 'Jetpack Compose'],
    ['material3', 'Material 3'],
    ['hilt', 'Hilt'],
    ['koin', 'Koin'],
    ['room', 'Room'],
    ['datastore', 'DataStore'],
    ['retrofit', 'Retrofit'],
    ['ktor', 'Ktor Client'],
    ['firebase', 'Firebase'],
    ['supabase', 'Supabase'],
    ['navigation', 'Navigation Compose'],
    ['workmanager', 'WorkManager']
  ];

  for (const [needle, label] of checks) {
    if (lower.includes(needle)) {
      detectedLibraries.push(label);
    }
  }

  const kotlinMatch = toml.match(/kotlin\s*=\s*"([^"]+)"/i);
  return {
    detectedLibraries,
    kotlinVersion: kotlinMatch?.[1]
  };
}
