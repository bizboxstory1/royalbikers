/** Smaller Cloudinary copy of an image for thumbnails. Works on the server and in the browser. */
export function thumb(url: string, w = 480) {
  return url.includes("res.cloudinary.com") ? url.replace("/upload/", `/upload/f_auto,q_auto,c_fill,w_${w}/`) : url;
}
