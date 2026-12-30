import { BrowserBridge } from './browserBridge';
import type { DetectedProjectConfig, GeneratedDocFile, HostBridge } from './HostBridge';

declare global {
  interface Window {
    __ANDROID_STUDIO_THEME__?: 'light' | 'dark';
    __sendToStudio__?: (
      payload: string,
      onSuccess: (response: string) => void,
      onError: (code: number, message: string) => void
    ) => void;
  }
}

export class StudioBridge implements HostBridge {
  readonly environment = 'android-studio' as const;

  private call<T>(action: string, data?: unknown): Promise<T> {
    return new Promise((resolve, reject) => {
      if (!window.__sendToStudio__) {
        reject(new Error('Android Studio bridge not available'));
        return;
      }
      window.__sendToStudio__(
        JSON.stringify({ action, data }),
        (res) => resolve(JSON.parse(res) as T),
        (_code, msg) => reject(new Error(msg))
      );
    });
  }

  async getTheme(): Promise<'light' | 'dark'> {
    return window.__ANDROID_STUDIO_THEME__ ?? 'dark';
  }

  async inspectProject(): Promise<DetectedProjectConfig> {
    return this.call<DetectedProjectConfig>('inspectProject');
  }

  async exportFiles(files: GeneratedDocFile[], mode: 'structured' | 'flat') {
    return this.call<{ success: boolean; message: string }>('exportFiles', { files, mode });
  }

  async copyToClipboard(text: string): Promise<void> {
    await navigator.clipboard.writeText(text);
  }
}

export function createHostBridge(): HostBridge {
  return window.__sendToStudio__ ? new StudioBridge() : new BrowserBridge();
}
