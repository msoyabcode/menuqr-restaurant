// photo chhoti karne ka function
import { shrinkPhoto } from "@/lib/shrinkPhoto";

// chuni hui photo ko chhoti karke server par upload karo, photo ka link wapas do
export async function uploadMenuPhoto(file) {
  // photo hi honi chahiye
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose a photo");
  }

  // browser mein photo chhoti karo
  const blob = await shrinkPhoto(file);
  if (!blob) {
    throw new Error("Could not read this photo");
  }

  // chhoti photo server ko bhejo
  const res = await fetch("/api/admin/images", {
    method: "POST",
    headers: { "Content-Type": blob.type },
    body: blob,
  });
  const data = await res.json();

  // login khatam ho gaya, form ko batane ke liye status saath rakho
  if (res.status === 401) {
    const error = new Error("Login required");
    error.status = 401;
    throw error;
  }

  // upload fail hua
  if (!res.ok) {
    throw new Error(data.error || "Could not upload photo");
  }

  // photo ka link, jaise /api/images/6b0...
  return data.url;
}