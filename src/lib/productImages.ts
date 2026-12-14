import { CartItem } from '../types/product';

/**
 * Returns the exact image URL for a cart/order item based on its product,
 * selected bundle/presentation, size, and flavor.
 */
export function getCartItemImage(item: CartItem): string | undefined {
  const isTank =
    item.product.slug === 'tank-stronger-mass-gainer' ||
    item.product.id === 'prod_tank_01';

  if (isTank) {
    const idOrSize = `${item.bundle?.id || ''} ${item.selectedSize || ''} ${item.bundle?.name || ''}`;
    if (idOrSize.includes('2lbs') || idOrSize.includes('2 LBS')) {
      return '/images/landing/TANK-Vainilla-coco-2lbss-2025.png';
    }
    if (idOrSize.includes('3lbs') || idOrSize.includes('3 LBS')) {
      return '/images/landing/TANK-VAINILLA-3-lbs-2025.png';
    }
    if (idOrSize.includes('7lbs') || idOrSize.includes('7 LBS')) {
      return '/images/landing/tank-7libras-mas-shaker.jpg';
    }
  }

  const isCreatina =
    item.product.slug === 'creatina-monohidrato' ||
    item.product.id === 'prod_creatina_01';

  if (isCreatina) {
    if (item.bundle?.id === 'creatina_duo' || item.bundle?.units === 2) {
      return '/images/landing/DUO Creatina DELTA PROMO.jpeg';
    }
    if (item.bundle?.id === 'creatina_x3' || item.bundle?.units === 3) {
      return '/images/landing/Bodegon DELTA x 3 UND SIN SABOR.jpeg';
    }
    const flv = item.selectedFlavor || '';
    if (flv.includes('Maracuyá')) return '/images/landing/creatina-unidad-maracuya.png';
    if (flv.includes('Uva')) return '/images/landing/creatina-unidad-uva.png';
    if (flv.includes('Frutos Rojos')) return '/images/landing/creatina-unidad-frutos-rojos.png';
    return '/images/landing/creatina-unidad-sin-sabor.png';
  }

  return item.product.customImageUrl;
}
