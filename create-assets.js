const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir);
}

function createPlaceholderPNG(width, height, filename) {
  const pngData = Buffer.from([
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 
    0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, 
    0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 
    0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4, 
    0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41, 
    0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00, 
    0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00, 
    0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE, 
    0x42, 0x60, 0x82
  ]);
  
  const filePath = path.join(assetsDir, filename);
  fs.writeFileSync(filePath, pngData);
  console.log(`✓ Created ${filename}`);
}

// Crear los assets necesarios
console.log('Creating placeholder assets...\n');

createPlaceholderPNG(1024, 1024, 'icon.png');
createPlaceholderPNG(1024, 1024, 'adaptive-icon.png');
createPlaceholderPNG(1284, 2778, 'splash.png');
createPlaceholderPNG(48, 48, 'favicon.png');
createPlaceholderPNG(96, 96, 'notification-icon.png');

console.log('\n✅ All placeholder assets created successfully!');
console.log('\n📝 Note: These are minimal placeholder images.');
console.log('   For production, replace them with proper branded images.');
console.log('   See ASSETS_GUIDE.md for details.\n');
