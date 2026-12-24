/** Asks Cloudinary for a smaller image. Any other URL is returned unchanged. */
export function thumbnailUrl(url: string, width: number): string {
  if (!url.startsWith('https://res.cloudinary.com/')) return url;
  return url.replace('/image/upload/', `/image/upload/c_limit,w_${width},q_auto,f_auto/`);
}
