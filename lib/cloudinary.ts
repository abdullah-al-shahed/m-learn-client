export function cldThumb(url: string, width: number): string {
  const marker = "/upload/";
  const index = url.indexOf(marker);
  if (index === -1) return url;
  const transform = `w_${width},q_auto,f_auto,c_limit/`;
  return url.slice(0, index + marker.length) + transform + url.slice(index + marker.length);
}
