/**
 * Script de test pour vérifier la génération d'images d'articles
 * 
 * Usage: node scripts/test-image-generation.js
 */

// Charger les variables d'environnement depuis .env
require('dotenv').config();

const { createCanvas, loadImage, registerFont } = require('canvas');
const path = require('path');
const fs = require('fs');

// Enregistrer la police Mogra
const fontPath = path.join(process.cwd(), 'public', 'fonts', 'Mogra', 'Mogra-Regular.ttf');

console.log('🔍 Vérification du système de génération d\'images...\n');

// Test 1 : Vérifier que la police existe
console.log('📝 Test 1 : Vérification de la police Mogra');
if (fs.existsSync(fontPath)) {
  console.log('   ✅ Police trouvée:', fontPath);
  try {
    registerFont(fontPath, { family: 'Mogra' });
    console.log('   ✅ Police chargée avec succès\n');
  } catch (error) {
    console.error('   ❌ Erreur lors du chargement de la police:', error.message);
    process.exit(1);
  }
} else {
  console.error('   ❌ Police non trouvée:', fontPath);
  process.exit(1);
}

// Test 2 : Vérifier que Canvas fonctionne
console.log('📝 Test 2 : Vérification de Canvas');
try {
  const canvas = createCanvas(1200, 630);
  const ctx = canvas.getContext('2d');
  console.log('   ✅ Canvas créé avec succès (1200x630)\n');
} catch (error) {
  console.error('   ❌ Erreur lors de la création du canvas:', error.message);
  process.exit(1);
}

// Test 3 : Vérifier CLOUDINARY_URL
console.log('📝 Test 3 : Vérification de Cloudinary');
if (process.env.CLOUDINARY_URL) {
  console.log('   ✅ CLOUDINARY_URL est définie');
  // Masquer la clé API pour la sécurité
  const masked = process.env.CLOUDINARY_URL.replace(/api_key:([^@]+)@/, 'api_key:***@');
  console.log('   📌 URL:', masked, '\n');
} else {
  console.error('   ❌ CLOUDINARY_URL n\'est pas définie');
  console.error('   💡 Ajoutez CLOUDINARY_URL dans votre fichier .env\n');
  process.exit(1);
}

// Test 4 : Générer une image de test (sans upload)
console.log('📝 Test 4 : Génération d\'une image de test');
async function testImageGeneration() {
  try {
    const DEFAULT_BACKGROUND_IMAGE = 'https://res.cloudinary.com/dtyf1x4hy/image/upload/v1761134563/psychozarticlefont_rqhqud.png';
    
    console.log('   🎨 Chargement de l\'image de fond...');
    const bgImage = await loadImage(DEFAULT_BACKGROUND_IMAGE);
    console.log('   ✅ Image de fond chargée:', bgImage.width + 'x' + bgImage.height);

    console.log('   🎨 Génération d\'une image de test...');
    const canvas = createCanvas(1200, 630);
    const ctx = canvas.getContext('2d');

    // Dessiner l'image de fond
    ctx.drawImage(bgImage, 0, 0, 1200, 630);

    // Configurer le texte
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 72px Mogra';

    const testTitle = 'Test de Génération d\'Image';
    
    // Dessiner le contour blanc
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 12;
    ctx.strokeText(testTitle, 600, 315);

    // Dessiner le texte en bleu clair
    ctx.fillStyle = '#87CEEB';
    ctx.fillText(testTitle, 600, 315);

    // Sauvegarder l'image de test (optionnel)
    const buffer = canvas.toBuffer('image/png');
    const testImagePath = path.join(process.cwd(), 'test-image.png');
    fs.writeFileSync(testImagePath, buffer);
    
    console.log('   ✅ Image de test générée avec succès!');
    console.log('   📁 Sauvegardée dans:', testImagePath);
    console.log('   💡 Vous pouvez ouvrir ce fichier pour vérifier le rendu\n');

  } catch (error) {
    console.error('   ❌ Erreur lors de la génération de l\'image:', error.message);
    console.error('   📋 Détails:', error);
    process.exit(1);
  }
}

// Test 5 : Vérifier la connexion à la base de données
console.log('📝 Test 5 : Vérification de la base de données');
async function testDatabase() {
  try {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();
    
    const count = await prisma.article.count();
    console.log('   ✅ Connexion à la base de données réussie');
    console.log('   📊 Nombre d\'articles dans la base:', count, '\n');
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('   ❌ Erreur de connexion à la base de données:', error.message);
    process.exit(1);
  }
}

// Exécuter tous les tests
(async () => {
  await testImageGeneration();
  await testDatabase();
  
  console.log('='.repeat(80));
  console.log('✨ Tous les tests sont passés avec succès!');
  console.log('='.repeat(80));
  console.log('\n💡 Vous pouvez maintenant exécuter le script de mise à jour:');
  console.log('   node scripts/update-article-images.js\n');
})();

