import { execSync } from 'child_process';
import path from 'path';

console.log('[Icons] Running high-resolution icon generator via PowerShell System.Drawing...');
execSync('powershell -ExecutionPolicy Bypass -File scripts/generate-fav-pngs.ps1', {
  stdio: 'inherit',
  cwd: path.resolve('.'),
});
