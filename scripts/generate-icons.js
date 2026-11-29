import fs from 'fs';
import path from 'path';

const publicDir = path.resolve('client', 'public');
const iconsDir = path.join(publicDir, 'icons');

if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Master Racing PitStop Icon
// A high-speed, aerodynamic "P" fused with a kinetic racing winglet, speed slashes & telemetry indicators
const masterSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <!-- Background Gradient: Deep carbon weave -->
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#13151f" />
      <stop offset="50%" stop-color="#0a0b10" />
      <stop offset="100%" stop-color="#040507" />
    </linearGradient>

    <!-- Outer Chamfer Border Gradient -->
    <linearGradient id="borderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.9" />
      <stop offset="35%" stop-color="#ea580c" stop-opacity="0.6" />
      <stop offset="70%" stop-color="#3f3f46" stop-opacity="0.4" />
      <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.3" />
    </linearGradient>

    <!-- Aerodynamic Amber Blade Gradient -->
    <linearGradient id="amberBlade" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#b45309" />
      <stop offset="25%" stop-color="#d97706" />
      <stop offset="60%" stop-color="#f59e0b" />
      <stop offset="100%" stop-color="#fef08a" />
    </linearGradient>

    <!-- Nitro Racing Red -->
    <linearGradient id="nitroRed" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ef4444" />
      <stop offset="100%" stop-color="#dc2626" />
    </linearGradient>

    <!-- Electric Cyan Telemetry -->
    <linearGradient id="cyanSpark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="100%" stop-color="#0284c7" />
    </linearGradient>

    <!-- Radial Core Halo -->
    <radialGradient id="centerGlow" cx="45%" cy="40%" r="55%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.28" />
      <stop offset="45%" stop-color="#ea580c" stop-opacity="0.10" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0" />
    </radialGradient>

    <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Squircle Base Badge with Precision Racing Border -->
  <rect x="14" y="14" width="484" height="484" rx="118" fill="url(#bgGrad)" stroke="url(#borderGrad)" stroke-width="7" />

  <!-- Ambient Light Halo -->
  <rect x="22" y="22" width="468" height="468" rx="110" fill="url(#centerGlow)" />

  <!-- Dynamic Carbon Velocity Marks (Upper Right & Lower Left) -->
  <g opacity="0.18" stroke="#f59e0b" stroke-width="3" stroke-linecap="round">
    <line x1="84" y1="416" x2="136" y2="340" />
    <line x1="106" y1="416" x2="158" y2="340" />
    <line x1="128" y1="416" x2="180" y2="340" />
    <line x1="340" y1="168" x2="396" y2="92" />
    <line x1="362" y1="168" x2="418" y2="92" />
    <line x1="384" y1="168" x2="440" y2="92" />
  </g>

  <!-- THE PITSTOP "P" RACING WINGLET EMBLEM -->
  <g filter="url(#neonGlow)">
    <!-- Main Vertical Blade (Slanted 15 deg Forward) -->
    <polygon points="144,394 186,134 238,134 196,394" fill="url(#amberBlade)" />

    <!-- Upper Winglet Loop of "P" -->
    <path d="M 230 134 L 328 134 C 388 134 416 172 396 230 C 378 284 332 302 268 302 L 210 302 L 220 248 L 264 248 C 302 248 326 238 338 204 C 346 178 330 184 294 184 L 222 184 Z" fill="url(#amberBlade)" />
  </g>

  <!-- Speed Fin Cutout Highlight inside P -->
  <path d="M 264 196 L 308 196 C 324 196 332 204 326 220 C 320 236 308 240 290 240 L 254 240 Z" fill="#0d0e14" stroke="url(#cyanSpark)" stroke-width="4.5" />

  <!-- Supersonic Nitro Slashes (Bottom Right Winglet) -->
  <polygon points="244,324 356,324 338,362 238,362" fill="url(#nitroRed)" />
  <polygon points="364,324 398,324 386,362 352,362" fill="url(#amberBlade)" />

  <!-- Telemetry Apex Status Indicators -->
  <circle cx="168" cy="426" r="6" fill="#38bdf8" />
  <circle cx="194" cy="426" r="6" fill="#f59e0b" />
  <circle cx="220" cy="426" r="6" fill="#ef4444" />
</svg>`;

// Save master SVG files
fs.writeFileSync(path.join(iconsDir, 'logo.svg'), masterSvg);
fs.writeFileSync(path.join(publicDir, 'favicon.svg'), masterSvg);

// High-contrast Favicon SVG (optimized specifically for 16x16 / 32x32 browser tabs)
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <defs>
    <linearGradient id="favBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#171923" />
      <stop offset="100%" stop-color="#08090c" />
    </linearGradient>
    <linearGradient id="favAmber" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f59e0b" />
      <stop offset="100%" stop-color="#fef08a" />
    </linearGradient>
    <linearGradient id="favRed" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ef4444" />
      <stop offset="100%" stop-color="#f97316" />
    </linearGradient>
  </defs>
  <rect x="3" y="3" width="122" height="122" rx="30" fill="url(#favBg)" stroke="#f59e0b" stroke-width="4.5" />
  <!-- Bold high-visibility racing P -->
  <polygon points="36,98 47,30 61,30 50,98" fill="url(#favAmber)" />
  <path d="M 58 30 L 86 30 C 104 30 112 42 106 58 C 100 73 88 78 70 78 L 54 78 L 57 63 L 69 63 C 80 63 87 59 90 50 C 92 42 88 44 78 44 L 56 44 Z" fill="url(#favAmber)" />
  <!-- Kinetic speed slash -->
  <polygon points="62,84 92,84 87,94 60,94" fill="url(#favRed)" />
</svg>`;

fs.writeFileSync(path.join(publicDir, 'favicon.svg'), faviconSvg);

// Shortcuts SVGs:
const createRideSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
  <rect width="96" height="96" rx="24" fill="#0c0d12" stroke="#f59e0b" stroke-width="3" />
  <path d="M28 68 L48 24 L68 68 L48 54 Z" fill="#f59e0b" />
</svg>`;

const createParkSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
  <rect width="96" height="96" rx="24" fill="#0c0d12" stroke="#38bdf8" stroke-width="3" />
  <circle cx="48" cy="44" r="16" fill="none" stroke="#38bdf8" stroke-width="4" />
  <text x="48" y="52" font-family="sans-serif" font-weight="900" font-size="22" fill="#38bdf8" text-anchor="middle">P</text>
  <path d="M48 60 L48 76" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" />
</svg>`;

const createOdoSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
  <rect width="96" height="96" rx="24" fill="#0c0d12" stroke="#10b981" stroke-width="3" />
  <path d="M24 58 A 26 26 0 1 1 72 58" fill="none" stroke="#10b981" stroke-width="5" stroke-linecap="round" />
  <line x1="48" y1="48" x2="62" y2="34" stroke="#10b981" stroke-width="4" stroke-linecap="round" />
  <circle cx="48" cy="48" r="5" fill="#10b981" />
</svg>`;

const createFuelSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
  <rect width="96" height="96" rx="24" fill="#0c0d12" stroke="#f43f5e" stroke-width="3" />
  <path d="M36 28 L56 28 C60 28 62 31 62 35 L62 70 L34 70 L34 35 C34 31 36 28 36 28 Z" fill="none" stroke="#f43f5e" stroke-width="4" />
  <line x1="34" y1="44" x2="62" y2="44" stroke="#f43f5e" stroke-width="3" />
  <path d="M62 38 L70 46 L70 58 C70 61 68 63 65 63" fill="none" stroke="#f43f5e" stroke-width="3" stroke-linecap="round" />
</svg>`;

fs.writeFileSync(path.join(iconsDir, 'shortcut-ride.svg'), createRideSvg());
fs.writeFileSync(path.join(iconsDir, 'shortcut-park.svg'), createParkSvg());
fs.writeFileSync(path.join(iconsDir, 'shortcut-odo.svg'), createOdoSvg());
fs.writeFileSync(path.join(iconsDir, 'shortcut-fuel.svg'), createFuelSvg());

console.log('[Icons] Brand new SVG icons and favicons generated successfully.');
