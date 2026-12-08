#!/usr/bin/env node

/**
 * Gerador de Assets Placeholder para Dover Mobile
 * Cria assets básicos para desenvolvimento
 */

const fs = require('fs');
const path = require('path');

const ASSETS_DIR = path.join(__dirname, 'assets');

// Garante que o diretório existe
if (!fs.existsSync(ASSETS_DIR)) {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
}

// SVG simples para o ícone (1024x1024)
const iconSVG = `
<svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="1024" fill="#007AFF" rx="180"/>
  <text x="512" y="600" font-family="Arial, sans-serif" font-size="400" font-weight="bold" fill="white" text-anchor="middle">D</text>
</svg>
`;

// SVG para splash (1284x2778)
const splashSVG = `
<svg width="1284" height="2778" xmlns="http://www.w3.org/2000/svg">
  <rect width="1284" height="2778" fill="#FFFFFF"/>
  <circle cx="642" cy="1389" r="200" fill="#007AFF"/>
  <text x="642" y="1460" font-family="Arial, sans-serif" font-size="180" font-weight="bold" fill="white" text-anchor="middle">D</text>
  <text x="642" y="1650" font-family="Arial, sans-serif" font-size="60" fill="#333333" text-anchor="middle">Dover</text>
  <text x="642" y="1730" font-family="Arial, sans-serif" font-size="40" fill="#666666" text-anchor="middle">Marketplace de Serviços</text>
</svg>
`;

// SVG para adaptive icon (1024x1024)
const adaptiveIconSVG = iconSVG;

// SVG para favicon (48x48)
const faviconSVG = `
<svg width="48" height="48" xmlns="http://www.w3.org/2000/svg">
  <rect width="48" height="48" fill="#007AFF" rx="8"/>
  <text x="24" y="35" font-family="Arial, sans-serif" font-size="28" font-weight="bold" fill="white" text-anchor="middle">D</text>
</svg>
`;

// Salva os SVGs
fs.writeFileSync(path.join(ASSETS_DIR, 'icon.svg'), iconSVG.trim());
fs.writeFileSync(path.join(ASSETS_DIR, 'splash.svg'), splashSVG.trim());
fs.writeFileSync(path.join(ASSETS_DIR, 'adaptive-icon.svg'), adaptiveIconSVG.trim());
fs.writeFileSync(path.join(ASSETS_DIR, 'favicon.svg'), faviconSVG.trim());

console.log('✅ Assets SVG gerados com sucesso!');
console.log('');
console.log('📁 Arquivos criados:');
console.log('  - assets/icon.svg');
console.log('  - assets/splash.svg');
console.log('  - assets/adaptive-icon.svg');
console.log('  - assets/favicon.svg');
console.log('');
console.log('💡 Para converter SVG para PNG, use:');
console.log('  npm install -g sharp-cli');
console.log('  sharp -i assets/icon.svg -o assets/icon.png resize 1024 1024');
console.log('');
console.log('🚀 Ou use o Expo para gerar assets automaticamente:');
console.log('  npx expo customize assets');
