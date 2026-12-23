import categoryFurniture from '../assets/category-furniture.jpg'
import categoryPaints from '../assets/category-paints.jpg'
import categoryWallpapers from '../assets/category-wallpapers.jpg'
import collectionCeramics from '../assets/collection-ceramics.jpg'
import collectionLighting from '../assets/collection-lighting.jpg'
import collectionTextiles from '../assets/collection-textiles.jpg'
import collectionWood from '../assets/collection-wood.jpg'
import heroLiving from '../assets/hero-living.jpg'
import roomVisualizer from '../assets/room-visualizer.jpg'
import servicePainting from '../assets/service-painting.jpg'
import themeIndian from '../assets/theme-indian.jpg'
import themeLuxury from '../assets/theme-luxury.jpg'
import themeMinimalist from '../assets/theme-minimalist.jpg'

export const BUNDLED_CATALOG_ASSETS = {
  '/uploads/catalog/category-furniture.jpg': categoryFurniture,
  '/uploads/catalog/category-paints.jpg': categoryPaints,
  '/uploads/catalog/category-wallpapers.jpg': categoryWallpapers,
  '/uploads/catalog/collection-ceramics.jpg': collectionCeramics,
  '/uploads/catalog/collection-lighting.jpg': collectionLighting,
  '/uploads/catalog/collection-textiles.jpg': collectionTextiles,
  '/uploads/catalog/collection-wood.jpg': collectionWood,
  '/uploads/catalog/hero-living.jpg': heroLiving,
  '/uploads/catalog/room-visualizer.jpg': roomVisualizer,
  '/uploads/catalog/service-painting.jpg': servicePainting,
  '/uploads/catalog/theme-indian.jpg': themeIndian,
  '/uploads/catalog/theme-luxury.jpg': themeLuxury,
  '/uploads/catalog/theme-minimalist.jpg': themeMinimalist,
}

export function resolveBundledAsset(url) {
  if (!url) return ''
  return BUNDLED_CATALOG_ASSETS[url] || url
}
