import { apiFetch, apiUpload } from "./api";

export async function getMyProfile() {
  const payload = await apiFetch("/users/me");
  return payload.data?.user ?? null;
}

export async function updateMyProfile({ name, phone } = {}) {
  const body = {};
  if (name !== undefined) body.name = name;
  if (phone !== undefined) body.phone = phone;

  const payload = await apiFetch("/users/me", { method: "PATCH", body });
  return payload.data?.user ?? null;
}

export async function uploadMyProfileImage(file) {
  const formData = new FormData();
  formData.append("image", file);

  const payload = await apiUpload("/users/me/image", formData, { method: "PATCH" });
  return payload.data?.user ?? null;
}
