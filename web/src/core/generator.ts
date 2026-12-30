import type { GeneratedDocFile } from '../bridge/HostBridge';

export interface ProjectConfig {
  appName: string;
  shortDescription: string;
  packageName: string;
  status: 'planning' | 'development' | 'maintenance';
  architecture: string;
  di: string;
  localData: string;
  networking: string;
  exportMode: 'structured' | 'flat';
  detectedLibraries: string[];
}

export function generateDocumentation(config: ProjectConfig): GeneratedDocFile[] {
  const prefix = config.exportMode === 'structured' ? 'docs/' : '';
  const appName = config.appName.trim() || 'TODO: App Name';
  const desc = config.shortDescription.trim() || 'TODO: Short description';
  const pkg = config.packageName.trim() || 'TODO: com.example.app';

  const docRefs = [
    `- \`${prefix}PRD.md\` — Product requirements and scope.`,
    `- \`${prefix}ARCHITECTURE.md\` — Structure, layers, and data flow.`,
    `- \`${prefix}TECH_STACK.md\` — Selected technologies and rationale.`,
    `- \`${prefix}DESIGN.md\` — Visual system and interaction rules.`,
    `- \`${prefix}DECISIONS.md\` — Recorded decisions.`
  ];
  if (config.status !== 'planning') {
    docRefs.push(`- \`${prefix}HANDOVER.md\` — Current status and next steps.`);
  }

  const agentsMd = `# AGENTS.md

## Project
- Name: ${appName}
- Package: ${pkg}
- Purpose: ${desc}
- Status: ${config.status}

## Read Before Making Changes
${docRefs.join('\n')}

## Project Rules
- Inspect existing implementation before changing code.
- Preserve established architecture (${config.architecture}).
- Make small, focused changes; avoid unrelated refactoring.
- Never claim a build or test passed without executing it.

## Android Rules
- Respect lifecycle and process recreation.
- Keep blocking work off the main thread.
- Handle loading, empty, success, and error states.
`;

  const prdMd = `# PRD — ${appName}

## Overview
${desc}

## Status
- Current stage: **${config.status}**

## Core Features
- TODO: List confirmed core features.

## Out of Scope
- TODO: List features intentionally excluded from v1.
`;

  const archMd = `# Architecture — ${appName}

- Architecture: **${config.architecture}**
- Dependency Injection: **${config.di}**
- Local Data: **${config.localData}**
- Networking: **${config.networking}**
`;

  const techMd = `# Tech Stack — ${appName}

- Language: Kotlin
- UI: Jetpack Compose + Material 3
- Architecture: ${config.architecture}
- DI: ${config.di}
- Local Data: ${config.localData}
- Networking: ${config.networking}
${config.detectedLibraries.length ? `\n## Detected from libs.versions.toml\n${config.detectedLibraries.map((l) => `- ${l} (Confirmed)`).join('\n')}` : ''}
`;

  const designMd = `# Design System — ${appName}

- Theme: TODO (Light / Dark / Follow system)
- Dynamic Color: TODO
- Typography: System default / TODO custom font
`;

  const decisionsMd = `# Decisions — ${appName}

## Initial Stack
- Status: Confirmed
- Architecture: ${config.architecture}
- DI: ${config.di}
`;

  const files: GeneratedDocFile[] = [
    { relativePath: 'AGENTS.md', content: agentsMd },
    { relativePath: `${prefix}PRD.md`, content: prdMd },
    { relativePath: `${prefix}ARCHITECTURE.md`, content: archMd },
    { relativePath: `${prefix}TECH_STACK.md`, content: techMd },
    { relativePath: `${prefix}DESIGN.md`, content: designMd },
    { relativePath: `${prefix}DECISIONS.md`, content: decisionsMd },
    { relativePath: 'android-md.json', content: JSON.stringify(config, null, 2) }
  ];

  if (config.status !== 'planning') {
    files.push({
      relativePath: `${prefix}HANDOVER.md`,
      content: `# Handover — ${appName}\n\n## Completed\n- TODO\n\n## Next Steps\n- TODO\n`
    });
  }

  return files;
}
