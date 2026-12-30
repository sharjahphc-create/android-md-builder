export type HostEnvironment = 'browser' | 'android-studio';

export interface DetectedProjectConfig {
  appName?: string;
  packageName?: string;
  minSdk?: number;
  targetSdk?: number;
  libsVersionsToml?: string;
  buildGradleKts?: string;
  existingDocs: Record<string, string>;
}

export interface GeneratedDocFile {
  relativePath: string;
  content: string;
}

export interface HostBridge {
  readonly environment: HostEnvironment;
  getTheme(): Promise<'light' | 'dark'>;
  inspectProject(): Promise<DetectedProjectConfig>;
  exportFiles(files: GeneratedDocFile[], mode: 'structured' | 'flat'): Promise<{
    success: boolean;
    message: string;
  }>;
  copyToClipboard(text: string): Promise<void>;
}
