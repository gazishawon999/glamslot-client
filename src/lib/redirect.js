export function getRoleDashboard(role) {
  return role === "admin" ? "/dashboard/admin" : "/dashboard/customer";
}

export function getSafeRedirect(value, fallback = "/") {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048) {
    return fallback;
  }

  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    return fallback;
  }

  if (!decoded.startsWith("/")) return fallback;
  if (decoded.startsWith("//") || decoded.startsWith("/\\")) return fallback;
  if (decoded.includes("\\")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(decoded)) return fallback;

  const pathOnly = decoded.split(/[?#]/)[0];
  if (pathOnly === "/sign-in" || pathOnly === "/sign-up") return fallback;

  return decoded;
}

export function resolvePostAuthRedirect({ next, role }) {
  const fallback = getRoleDashboard(role);
  const safe = getSafeRedirect(next, fallback);

  if (safe.startsWith("/dashboard/admin") && role !== "admin") return fallback;
  if (safe.startsWith("/dashboard/customer") && role === "admin") return fallback;

  return safe;
}
