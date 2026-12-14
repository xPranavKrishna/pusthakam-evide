// Plain words for dad. Firebase error codes in, short message out.
export function friendlyError(e: unknown): string {
  const code = (e as { code?: string })?.code ?? "";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/invalid-login-credentials") return "Wrong password. Try again.";
  if (code === "auth/too-many-requests") return "Too many tries. Wait a few minutes, or use Forgot password.";
  if (code === "auth/network-request-failed") return "No internet. Connect and try again.";
  if (code === "auth/user-disabled") return "This login is turned off.";
  return "Could not sign in. Try again.";
}
