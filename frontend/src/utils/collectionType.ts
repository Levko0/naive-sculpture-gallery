export type CollectionType = 'PRIVATE' | 'MUSEUM';

export const MUSEUM_COLLECTION_SLUGS = new Set<string>([
  'anhel-marmur-2026',
  'anhel-piskovyk-2026',
  'anhel-shcho-ne-poletiv',
  'anhelyk-marmur',
  'anhelyk-piskovyk',
  'arkhanhel-mykhail-2025',
  'arkhanhel-mykhail-piskovyk',
  'hutsulska-rodyna-piskovyk',
  'koliadnytskyi-khrest-piskovyk',
  'kozak-drimaie-2025',
  'kozak-piskovyk-2025',
  'maty-z-dytiam-bazalt',
  'maty-z-dytiam-piskovyk',
  'monakh-bazalt',
  'neomoisei-bazalt',
  'pokrova-piskovyk',
  'rizdvo-piskovyk',
  'skhid-zakhid-labradorit',
  'staryi-monakh-habbro',
  'sv-dymytrii-piskovyk',
  'sv-edihna-z-anhelom-piskovyk',
  'tsar-piskovyk-167',
  'zub-marmur',
  'anhel-korona-tyshi',
  'pokrova-z-kozakamy-bazalt',
  'zvizdar-piskovyk-2025',
  'arkhanhel-mykhail-piskovyk-2025',
]);

export function getCollectionType(sculpture: { slug: string; collection_type?: CollectionType }): CollectionType {
  if (sculpture.collection_type) return sculpture.collection_type;
  return MUSEUM_COLLECTION_SLUGS.has(sculpture.slug) ? 'MUSEUM' : 'PRIVATE';
}
