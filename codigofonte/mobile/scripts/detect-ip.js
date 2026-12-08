#!/usr/bin/env node
/**
 * Script para detectar automaticamente o IP da máquina
 * Funciona em Windows, Linux e macOS
 */

const os = require('os');
const fs = require('fs');
const path = require('path');

/**
 * Detecta o IP da rede local (Wi-Fi ou Ethernet)
 * Prioriza redes não-virtuais (evita Docker, VirtualBox, WSL)
 */
function detectLocalIP() {
  const interfaces = os.networkInterfaces();
  const validIPs = [];

  // Nomes de interfaces a ignorar (redes virtuais)
  const ignoreInterfaces = [
    'vEthernet',
    'VMware',
    'VirtualBox',
    'Docker',
    'WSL',
    'lo',
    'loopback',
    'Loopback',
  ];

  for (const [name, addresses] of Object.entries(interfaces)) {
    // Pula interfaces virtuais
    if (ignoreInterfaces.some((ignore) => name.includes(ignore))) {
      continue;
    }

    for (const addr of addresses) {
      // Filtra apenas IPv4 não-loopback
      if (addr.family === 'IPv4' && !addr.internal) {
        validIPs.push({
          name,
          ip: addr.address,
          // Prioriza redes 192.168.x.x ou 10.x.x.x (redes privadas comuns)
          priority: addr.address.startsWith('192.168.') || addr.address.startsWith('10.') ? 1 : 0,
        });
      }
    }
  }

  // Ordena por prioridade (redes privadas primeiro)
  validIPs.sort((a, b) => b.priority - a.priority);

  if (validIPs.length === 0) {
    console.error('❌ Nenhum endereço IP de rede local encontrado!');
    console.error('   Certifique-se de estar conectado a uma rede (Wi-Fi ou Ethernet).');
    process.exit(1);
  }

  const selected = validIPs[0];
  console.log(`\n🌐 Endereço IP detectado:`);
  console.log(`   Interface: ${selected.name}`);
  console.log(`   IP: ${selected.ip}\n`);

  if (validIPs.length > 1) {
    console.log('ℹ️  Outros IPs disponíveis:');
    validIPs.slice(1).forEach((ip) => {
      console.log(`   - ${ip.name}: ${ip.ip}`);
    });
    console.log();
  }

  return selected.ip;
}

/**
 * Cria arquivo de configuração com o IP detectado
 */
function createConfigFile(ip) {
  const configDir = path.join(__dirname, '..');
  const configPath = path.join(configDir, 'api.config.js');

  const configContent = `/**
 * Configuração da API - IP detectado automaticamente
 *
 * Este arquivo é gerado automaticamente pelo script detect-ip.js
 * Se o IP estiver incorreto, execute: npm run detect-ip
 *
 * Gerado em: ${new Date().toLocaleString('pt-BR')}
 */

const API_CONFIG = {
  // IP da máquina host (detectado automaticamente)
  HOST_IP: '${ip}',

  // Porta do backend
  API_PORT: 8000,

  // URL completa da API
  get API_URL() {
    return \`http://\${this.HOST_IP}:\${this.API_PORT}\`;
  },
};

// Export CommonJS (para React Native/Metro)
module.exports = API_CONFIG;
`;

  fs.writeFileSync(configPath, configContent, 'utf8');
  console.log(`✅ Arquivo de configuração criado: ${configPath}`);
  console.log(`   URL da API: http://${ip}:8000\n`);

  return configPath;
}

/**
 * Atualiza .gitignore para não commitar o arquivo de config
 */
function updateGitignore() {
  const gitignorePath = path.join(__dirname, '..', '.gitignore');
  const configEntry = 'api.config.js';

  let gitignoreContent = '';
  if (fs.existsSync(gitignorePath)) {
    gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');
  }

  if (!gitignoreContent.includes(configEntry)) {
    gitignoreContent += `\n# API configuration (auto-generated)\n${configEntry}\n`;
    fs.writeFileSync(gitignorePath, gitignoreContent, 'utf8');
    console.log('✅ .gitignore atualizado');
  }
}

// Execução principal
if (require.main === module) {
  console.log('🔍 Detectando endereço IP da rede local...\n');

  const ip = detectLocalIP();
  createConfigFile(ip);
  updateGitignore();

  console.log('✨ Configuração concluída!');
  console.log('\n📱 Próximos passos:');
  console.log('   1. Conecte seu smartphone à mesma rede Wi-Fi');
  console.log('   2. Execute: npm start');
  console.log('   3. Escaneie o QR Code com Expo Go\n');
}

module.exports = { detectLocalIP, createConfigFile };
