import React, { useMemo, useState } from 'react';
import { createHostBridge } from './bridge/studioBridge';
import { generateDocumentation, type ProjectConfig } from './core/generator';
import { parseLibsVersionsToml } from './core/tomlParser';

export default function App() {
  const bridge = useMemo(() => createHostBridge(), []);
  const [config, setConfig] = useState<ProjectConfig>({
    appName: '',
    shortDescription: '',
    packageName: '',
    status: 'planning',
    architecture: 'MVVM',
    di: 'Hilt',
    localData: 'Room',
    networking: 'Retrofit + OkHttp',
    exportMode: 'structured',
    detectedLibraries: []
  });
  const [tomlInput, setTomlInput] = useState('');
  const [selectedFile, setSelectedFile] = useState('AGENTS.md');
  const [statusMessage, setStatusMessage] = useState('');

  const files = useMemo(() => generateDocumentation(config), [config]);
  const activeFile = files.find((f) => f.relativePath === selectedFile) ?? files[0];

  const handleParseToml = () => {
    const parsed = parseLibsVersionsToml(tomlInput);
    setConfig((prev) => ({ ...prev, detectedLibraries: parsed.detectedLibraries }));
    setStatusMessage(`Detected ${parsed.detectedLibraries.length} libraries from libs.versions.toml`);
  };

  const handleExport = async () => {
    const res = await bridge.exportFiles(files, config.exportMode);
    setStatusMessage(res.message);
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Android MD Builder <span className="badge">{bridge.environment}</span></h1>
        <p>Generate consistent Android documentation and AI coding-agent rules without empty guesswork.</p>
      </div>

      <div className="card">
        <h2>1. App Info</h2>
        <div className="row">
          <div>
            <label>App Name</label>
            <input
              value={config.appName}
              onChange={(e) => setConfig({ ...config, appName: e.target.value })}
              placeholder="e.g. DailyDrama"
            />
          </div>
          <div>
            <label>Package Name</label>
            <input
              value={config.packageName}
              onChange={(e) => setConfig({ ...config, packageName: e.target.value })}
              placeholder="com.example.app"
            />
          </div>
          <div>
            <label>Development Status</label>
            <select
              value={config.status}
              onChange={(e) => setConfig({ ...config, status: e.target.value as ProjectConfig['status'] })}
            >
              <option value="planning">Planning</option>
              <option value="development">Development</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          <label>Short Description</label>
          <input
            value={config.shortDescription}
            onChange={(e) => setConfig({ ...config, shortDescription: e.target.value })}
            placeholder="One sentence explaining what the app does"
          />
        </div>
      </div>

      <div className="card">
        <h2>2. Stack & Optional libs.versions.toml Import</h2>
        <div className="row">
          <div>
            <label>Architecture</label>
            <select value={config.architecture} onChange={(e) => setConfig({ ...config, architecture: e.target.value })}>
              <option>MVVM</option>
              <option>MVI</option>
              <option>Clean Architecture</option>
              <option>Simple layered architecture</option>
            </select>
          </div>
          <div>
            <label>Dependency Injection</label>
            <select value={config.di} onChange={(e) => setConfig({ ...config, di: e.target.value })}>
              <option>Hilt</option>
              <option>Koin</option>
              <option>Manual dependency injection</option>
            </select>
          </div>
          <div>
            <label>Export Layout</label>
            <select
              value={config.exportMode}
              onChange={(e) => setConfig({ ...config, exportMode: e.target.value as 'structured' | 'flat' })}
            >
              <option value="structured">Structured (/AGENTS.md + /docs/*.md)</option>
              <option value="flat">Flat in project root</option>
            </select>
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          <label>Paste gradle/libs.versions.toml (optional)</label>
          <textarea
            value={tomlInput}
            onChange={(e) => setTomlInput(e.target.value)}
            placeholder="[libraries]..."
          />
          <button className="secondary" style={{ marginTop: 8 }} onClick={handleParseToml}>
            Detect Libraries
          </button>
        </div>
      </div>

      <div className="card">
        <h2>3. Preview & Export</h2>
        <div style={{ marginBottom: 12 }}>
          {files.map((f) => (
            <button
              key={f.relativePath}
              className={activeFile.relativePath === f.relativePath ? '' : 'secondary'}
              style={{ marginBottom: 8 }}
              onClick={() => setSelectedFile(f.relativePath)}
            >
              {f.relativePath}
            </button>
          ))}
        </div>
        <pre>{activeFile.content}</pre>
        <div style={{ marginTop: 12 }}>
          <button onClick={handleExport}>
            {bridge.environment === 'android-studio' ? 'Export to Project' : 'Download ZIP'}
          </button>
          <button className="secondary" onClick={() => bridge.copyToClipboard(activeFile.content)}>
            Copy Active File
          </button>
        </div>
        {statusMessage && <p style={{ marginTop: 10, color: '#9ec0ff' }}>{statusMessage}</p>}
      </div>
    </div>
  );
}
