import JSZip from 'jszip';
import type { DetectedProjectConfig, GeneratedDocFile, HostBridge } from './HostBridge';

export class BrowserBridge implements HostBridge {
  readonly environment = 'browser' as const;

  async getTheme(): Promise<'light' | 'dark'> {
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  async inspectProject(): Promise<DetectedProjectConfig> {
    return { existingDocs: {} };
  }

  async exportFiles(files: GeneratedDocFile[]): Promise<{ success: boolean; message: string }> {
    const zip = new JSZip();
    for (const file of files) {
      zip.file(file.relativePath, file.content);
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'android-md-docs.zip';
    a.click();
    URL.revokeObjectURL(url);
    return { success: true, message: `Downloaded ${files.length} files as android-md-docs.zip` };
  }

  async copyToClipboard(text: string): Promise<void> {
    await navigator.clipboard.writeText(text);
  }
}
