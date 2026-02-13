import { cookies } from "next/headers";

const AUTH_COOKIE_NAME = "auth_token";
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours

interface SessionData {
  username: string;
  expiresAt: number;
}

export async function createSession(username: string): Promise<string> {
  const sessionData: SessionData = {
    username,
    expiresAt: Date.now() + SESSION_DURATION,
  };
  
  // In production, you should use proper JWT signing
  const token = Buffer.from(JSON.stringify(sessionData)).toString("base64");
  
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_DURATION / 1000,
    path: "/",
  });
  
  return token;
}

export async function getSession(): Promise<SessionData | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    
    if (!token) return null;
    
    const sessionData: SessionData = JSON.parse(
      Buffer.from(token, "base64").toString()
    );
    
    if (sessionData.expiresAt < Date.now()) {
      await destroySession();
      return null;
    }
    
    return sessionData;
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}

export function validateCredentials(
  username: string,
  password: string
): boolean {
  const validUsername = process.env.AUTH_USERNAME;
  const validPassword = process.env.AUTH_PASSWORD;
  
  if (!validUsername || !validPassword) {
    console.error("AUTH_USERNAME or AUTH_PASSWORD not set in environment variables");
    return false;
  }
  
  return username === validUsername && password === validPassword;
}
