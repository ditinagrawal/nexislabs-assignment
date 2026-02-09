// Simple JWT decode function (only decodes payload, doesn't verify signature)
export function decodeJWT(token: string): { id: string; role: string } | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    
    const payload = parts[1];
    const decoded = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return decoded;
  } catch (error) {
    return null;
  }
}
