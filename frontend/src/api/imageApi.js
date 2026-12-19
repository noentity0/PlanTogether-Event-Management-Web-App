import axiosClient from "./axiosClient";

export async function uploadEventImage(file) {
  const body = new FormData();
  body.append("image", file);
  const { data } = await axiosClient.post("/api/uploads/event-image", body, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function deleteEventImage(publicId) {
  if (!publicId) return;
  await axiosClient.delete("/api/uploads/event-image", { data: { public_id: publicId } });
}
