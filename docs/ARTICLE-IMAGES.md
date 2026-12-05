# Système de Génération d'Images d'Articles

## Vue d'ensemble

Ce système génère automatiquement des images personnalisées pour les articles avec le titre écrit en utilisant la police Mogra.

### Caractéristiques

- **Image de fond** : https://res.cloudinary.com/dtyf1x4hy/image/upload/v1761134563/psychozarticlefont_rqhqud.png
- **Police** : Mogra (située dans `/public/fonts/Mogra/Mogra-Regular.ttf`)
- **Texte** : Bleu clair (`#87CEEB`) avec contours blancs épais
- **Disposition** : Titre centré sur l'image avec wrapping automatique
- **Taille** : 1200x630px (format optimal pour les réseaux sociaux)

## Utilisation

### 1. Mise à jour de tous les articles existants

Pour mettre à jour toutes les images des articles existants dans la base de données :

```bash
cd /home/margoul1/Working/myApps/PBN/done/blog-psycho
node scripts/update-article-images.js
```

**Important** : Assurez-vous que la variable d'environnement `CLOUDINARY_URL` est définie dans votre fichier `.env`.

Le script va :
1. Récupérer tous les articles de la base de données
2. Générer une nouvelle image pour chaque article avec son titre
3. Uploader l'image sur Cloudinary
4. Mettre à jour l'article dans la base de données
5. Afficher un rapport détaillé de la progression

### 2. Création automatique pour les nouveaux articles

Lorsque vous créez un nouvel article via l'interface admin, l'image est **automatiquement générée** avec le titre de l'article.

**Route API** : `POST /api/admin/articles`

Le système génère automatiquement l'image même si vous fournissez une URL d'image dans le formulaire.

### 3. Mise à jour automatique quand le titre change

Lorsque vous modifiez un article et changez son titre, une **nouvelle image est automatiquement générée** avec le nouveau titre.

**Route API** : `PATCH /api/admin/articles/[id]`

Si le titre reste identique, l'image n'est pas régénérée.

### 4. Génération manuelle via l'API

Vous pouvez également générer une image manuellement via l'API :

```bash
curl -X POST https://votre-domaine.com/api/admin/generate-article-image \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer VOTRE_TOKEN" \
  -d '{"title": "Titre de votre article"}'
```

**Réponse** :
```json
{
  "imageUrl": "https://res.cloudinary.com/..."
}
```

## Architecture

### Fichiers créés

1. **`/lib/image-generator.ts`**
   - Fonction principale : `generateArticleImage(title, backgroundImageUrl?)`
   - Utilise la bibliothèque `canvas` pour dessiner le texte sur l'image
   - Gère le wrapping automatique du texte
   - Upload l'image sur Cloudinary

2. **`/app/api/admin/generate-article-image/route.ts`**
   - Route API pour générer des images manuellement
   - Nécessite une authentification admin

3. **`/scripts/update-article-images.js`**
   - Script Node.js pour mettre à jour tous les articles existants
   - Affiche une progression détaillée
   - Gère les erreurs de manière gracieuse

4. **Modifications des routes existantes** :
   - `/app/api/admin/articles/route.ts` (création)
   - `/app/api/admin/articles/[id]/route.ts` (modification)

## Personnalisation

### Changer la couleur du texte

Dans `/lib/image-generator.ts`, modifiez la ligne :

```typescript
ctx.fillStyle = '#87CEEB'; // Bleu ciel
```

Exemples de couleurs :
- `#FF6B6B` - Rouge corail
- `#4ECDC4` - Turquoise
- `#FFE66D` - Jaune
- `#95E1D3` - Vert menthe

### Changer la couleur du contour

Dans `/lib/image-generator.ts`, modifiez :

```typescript
ctx.strokeStyle = 'white'; // Contour blanc
ctx.lineWidth = 12; // Épaisseur du contour
```

### Changer la taille de la police

Les tailles de police s'adaptent automatiquement en fonction de la longueur du titre :
- Titre court (< 30 caractères) : 72px
- Titre moyen (30-50 caractères) : 60px
- Titre long (> 50 caractères) : 48px

Vous pouvez modifier ces valeurs dans la fonction `generateArticleImage`.

### Utiliser une autre image de fond

Vous pouvez spécifier une autre image de fond en passant l'URL en paramètre :

```typescript
const imageUrl = await generateArticleImage(
  "Mon Titre",
  "https://example.com/mon-image.png"
);
```

## Dépendances

- `canvas` : Pour générer les images avec du texte
- `cloudinary` : Pour uploader les images
- `@prisma/client` : Pour interagir avec la base de données

## Dépannage

### Erreur "Police Mogra non trouvée"

Vérifiez que le fichier existe :
```bash
ls /home/margoul1/Working/myApps/PBN/done/blog-psycho/public/fonts/Mogra/Mogra-Regular.ttf
```

### Erreur "CLOUDINARY_URL non définie"

Ajoutez la variable dans votre fichier `.env` :
```
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
```

### Les images ne s'affichent pas

1. Vérifiez que l'upload Cloudinary a réussi (regardez les logs)
2. Vérifiez que l'URL est correctement stockée dans la base de données
3. Testez l'URL de l'image directement dans votre navigateur

## Performance

- Génération d'une image : ~2-3 secondes
- Upload Cloudinary : ~1-2 secondes
- **Total** : ~3-5 secondes par image

Pour le script de mise à jour en masse, une pause de 1 seconde entre chaque article est ajoutée pour éviter de surcharger Cloudinary.

## Licence

Ce système fait partie du blog Psychoz. Tous droits réservés.

