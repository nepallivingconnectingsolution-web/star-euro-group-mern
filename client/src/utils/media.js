/* admin uploads are video when the address ends in a video extension */
export const isVideoUrl = (url) => /\.(mp4|webm|mov)(\?.*)?$/i.test(String(url || ''));

/* an uploaded picture's address; web addresses are used as they are */
export const mediaUrl = (url) => {
  const value = String(url || '').trim();
  if (!value) return '';
  if (/^(https?:)?\/\//i.test(value) || /^(data:|blob:)/i.test(value)) return value;
  return value.startsWith('/') ? value : `/${value}`;
};
