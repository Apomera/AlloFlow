import { describe, expect, it } from 'vitest';
// Host files (ANTI, its mirror, App.jsx) come back with the code moved out of them (host_handlers_source.jsx,
// allo_command_context_source.js, CDN view sources) put back; every other file reads unchanged.
import { readFileSync } from './helpers/host_source.js';
import { resolve } from 'node:path';

const anti = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8').replace(/\\r\\n/g, '\\n');
const historyPanel = readFileSync(resolve(process.cwd(), 'view_history_panel_source.jsx'), 'utf8').replace(/\\r\\n/g, '\\n');

describe('protected recovery app workflow', () => {
  it('fails closed at boot and renders an explicit locked workflow', () => {
    const vaultCheck = anti.indexOf('vaultModule?.isVaultStore?.(rawStore)');
    const plainNormalize = anti.indexOf('ALLO_WORKSPACE_RECOVERY.isSupportedPayload(rawStore)', vaultCheck);
    expect(vaultCheck).toBeGreaterThan(0);
    expect(plainNormalize).toBeGreaterThan(vaultCheck);
    // 2026-11-17: the dialog's title is translatable now (_crCopy); the host helper appends the dialog's source.
    expect(anti).toContain("canvasRecoveryDialogMode === 'vault-locked' ? _crCopy('canvas_recovery.title_vault_locked', 'Unlock protected saved work')");
    expect(anti).toContain("typeof renderCanvasRecoveryLockedScreen === 'function' ? renderCanvasRecoveryLockedScreen() : null");
    expect(anti).toContain("canvasRecoveryVaultState.enabled && canvasRecoveryVaultState.locked");
  });

  it('routes protected mutations and autosave through the vault controller', () => {
    expect(anti).toContain("candidate => controller.upsertSnapshot(candidate)");
    expect(anti).toContain("await controller.setPolicy(policy.id, policy.effectiveId)");
    expect(anti).toContain("await controller.setPinned(snapshotId, pinned === true)");
    expect(anti).toContain("await controller.deleteSnapshot(snapshotId)");
    expect(anti).toContain("await controller.restoreSnapshot(snapshotId)");
    expect(anti).toContain("ALLO_WORKSPACE_RECOVERY.stripLargeAssets(target, 'user-remove-media')");
  });

  it('confirms a shown-once recovery key before committing setup or rotation', () => {
    const generate = anti.indexOf('const recoveryCode = stack.crypto.generateRecoveryCode()');
    const pending = anti.indexOf("canvasRecoveryVaultPendingActionRef.current = { action: 'enable'", generate);
    const commit = anti.indexOf('commitCanvasRecoveryVaultEnable(pending.password, canvasRecoveryVaultForm.recoveryCode)', pending);
    expect(generate).toBeGreaterThan(0);
    expect(pending).toBeGreaterThan(generate);
    expect(commit).toBeGreaterThan(pending);
    expect(anti).toContain('controller.rotateRecoveryKey(canvasRecoveryVaultForm.recoveryCode)');
    expect(anti).toContain("if (canvasRecoveryVaultForm.mode === 'confirm-recovery-code') return;");
    expect(anti).toContain("recoveryCode: '',");
  });

  it('keeps encryption, recovery backup, and educator-gate claims distinct', () => {
    expect(anti).toContain('Protect Gemini Canvas recovery workspaces');
    expect(anti).toContain('Preferences, legacy offline caches, speech models, downloads, and other Canvas storage are not encrypted');
    expect(anti).toContain('Export encrypted backup');
    expect(anti).toContain('_alloS2T("canvas_recovery.ui.export_readable_copy", "Export readable copy")'); // 0a7ad5f051 i18n wrap
    expect(anti).toContain('it does not encrypt data and is not a server authorization boundary');
  });

  it('shows locked status and the protected count instead of claiming the tab is saved', () => {
    expect(historyPanel).toContain("canvasRecoverySaveStatus === 'locked'");
    expect(historyPanel).toContain('Protected recovery workspaces locked');
    expect(historyPanel).toContain('<Lock size={10}');
    expect(anti).toContain('canvasRecoveryVaultState.enabled ? canvasRecoveryVaultState.snapshotCount');
  });
});
