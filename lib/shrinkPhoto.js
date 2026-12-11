// photo ki sabse badi side kitne pixel tak rakhni hai
const MAX_SIDE = 800;

// server 400 KB se badi photo nahi leta, isliye isse chhota rakhna hai
const MAX_BYTES = 380 * 1024;

// canvas ko JPEG photo mein badalne wala chhota helper
function canvasToBlob(canvas, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

// chuni hui photo ko chhoti karke JPEG banao, ye sirf browser mein chalta hai
export async function shrinkPhoto(file) {
  // photo ko browser mein kholo
  const bitmap = await createImageBitmap(file);

  // kitna chhota karna hai: badi side 800 se zyada ho tabhi, warna wahi size
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  // canvas par chhoti photo banao
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d").drawImage(bitmap, 0, 0, width, height);

  // pehle achhi quality se JPEG banao
  let blob = await canvasToBlob(canvas, 0.8);

  // abhi bhi badi hai to quality kam karke dobara
  if (blob && blob.size > MAX_BYTES) {
    blob = await canvasToBlob(canvas, 0.6);
  }

  return blob;
}