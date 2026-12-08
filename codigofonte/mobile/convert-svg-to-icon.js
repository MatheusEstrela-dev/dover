/**
 * Script para converter SVG em PNG para ícone do app
 * Usa sharp ou sharp-cli se disponível, caso contrário fornece instruções
 */

const fs = require('fs');
const path = require('path');

const svgPath = path.join(__dirname, 'assets', 'icon.svg');
const pngPath = path.join(__dirname, 'assets', 'icon.png');
const adaptivePngPath = path.join(__dirname, 'assets', 'adaptive-icon.png');

console.log('🎨 Convertendo SVG para PNG...\n');

// Verificar se o SVG existe
if (!fs.existsSync(svgPath)) {
  console.error('❌ Arquivo icon.svg não encontrado em assets/');
  console.log('💡 Certifique-se de que o arquivo SVG está em: assets/icon.svg');
  process.exit(1);
}

// Tentar usar sharp (se instalado)
try {
  const sharp = require('sharp');
  
  console.log('✅ Usando sharp para converter...');
  
  // Converter para icon.png (1024x1024)
  sharp(svgPath)
    .resize(1024, 1024, {
      fit: 'contain',
      background: { r: 255, g: 255, b: 255, alpha: 0 }
    })
    .png()
    .toFile(pngPath)
    .then(() => {
      console.log('✅ icon.png criado (1024x1024)');
      
      // Copiar para adaptive-icon.png
      return sharp(pngPath)
        .toFile(adaptivePngPath);
    })
    .then(() => {
      console.log('✅ adaptive-icon.png criado (1024x1024)');
      console.log('\n🎉 Conversão concluída!');
      console.log('📱 Agora você pode compilar o APK com:');
      console.log('   eas build --platform android --profile preview');
    })
    .catch(err => {
      console.error('❌ Erro ao converter:', err.message);
      showManualInstructions();
    });
    
} catch (error) {
  console.log('⚠️  Sharp não está instalado. Instalando...\n');
  showInstallInstructions();
}

function showInstallInstructions() {
  console.log('📦 Para converter SVG para PNG, você precisa instalar sharp:');
  console.log('');
  console.log('   npm install --save-dev sharp');
  console.log('');
  console.log('Depois execute novamente este script:');
  console.log('   node convert-svg-to-icon.js');
  console.log('');
  console.log('--- OU ---');
  console.log('');
  console.log('Use uma ferramenta online:');
  console.log('1. Acesse: https://convertio.co/pt/svg-png/');
  console.log('2. Faça upload do arquivo: assets/icon.svg');
  console.log('3. Configure: Largura: 1024, Altura: 1024');
  console.log('4. Baixe e salve como: assets/icon.png');
  console.log('5. Copie icon.png para adaptive-icon.png');
}

function showManualInstructions() {
  console.log('\n📋 Instruções Manuais:');
  console.log('');
  console.log('1. Abra o arquivo SVG em um editor (Inkscape, Illustrator, etc.)');
  console.log('2. Exporte como PNG com tamanho 1024x1024 pixels');
  console.log('3. Salve como: assets/icon.png');
  console.log('4. Copie para: assets/adaptive-icon.png');
  console.log('');
  console.log('Ou use ferramentas online:');
  console.log('- https://convertio.co/pt/svg-png/');
  console.log('- https://www.freeconvert.com/svg-to-png');
}

