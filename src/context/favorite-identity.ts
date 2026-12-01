export function favoriteKey(value: string) {
    return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, "-").replace(/[^\w-]+/g, "").replace(/--+/g, "-");
}
export function productFavoriteKeys(id: unknown, slug: string): string[] {
    const raw = String(id ?? "");
    const legacy = favoriteKey(slug);
    return /^[1-9][0-9]*$/.test(raw) ? [...new Set([`id-${raw}`, raw, legacy].filter(Boolean))] : [legacy].filter(Boolean);
}
export function matchesFavorite(favorites: string[], id: unknown, slug: string): boolean {
    return productFavoriteKeys(id, slug).some(key => favorites.includes(key));
}
export function toggleProductKeys(current: string[], id: unknown, slug: string): string[] {
    const keys = productFavoriteKeys(id, slug);
    if (!keys.length) return current;
    return keys.some(key => current.includes(key)) ? current.filter(key => !keys.includes(key)) : [...current, keys[0]];
}
