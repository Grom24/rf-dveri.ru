const rutubeLink = /^https?:\/\/(?:www\.)?rutube\.ru\/(?:video|shorts|play\/embed)\/([\w-]+)\/?(\?[^#]*)?(?:#.*)?$/i;

export function getRutubeEmbedUrl(value) {
  const match = rutubeLink.exec(value);
  if (!match) return null;

  return new URL(`https://rutube.ru/play/embed/${match[1]}/${match[2] ?? ''}`);
}
