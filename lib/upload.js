import { api } from "./api";

// Shrinks big phone photos before upload (max 1280px, JPEG).
async function compress(file) {
  if (!file.type.startsWith("image/")) return file;
  try {
    const bmp = await createImageBitmap(file);
    const max = 1280;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.75));
    return blob || file;
  } catch {
    return file;
  }
}

// Uploads a photo/video straight from the browser to Cloudinary using a signature from our server.
export async function uploadMedia(file) {
  const f = await compress(file);
  if (f.size > 25 * 1024 * 1024) throw new Error("File is too large (max 25 MB)");
  const sig = await api("/upload/sign", { method: "POST" });
  const fd = new FormData();
  fd.append("file", f);
  fd.append("api_key", sig.apiKey);
  fd.append("timestamp", String(sig.timestamp));
  fd.append("signature", sig.signature);
  fd.append("folder", sig.folder);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`, { method: "POST", body: fd });
  const d = await res.json();
  if (!res.ok) throw new Error((d.error && d.error.message) || "Upload failed");
  return { url: d.secure_url, type: d.resource_type === "video" ? "video" : "image" };
}
