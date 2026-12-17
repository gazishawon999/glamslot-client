import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
import { AUTH_BASE_URL } from "./env";

export const authClient = createAuthClient({
  baseURL: AUTH_BASE_URL,
  plugins: [jwtClient()],
});
