/**
 * API configuration.
 * NEXT_PUBLIC_API_URL takes precedence (used by Vercel/local env vars).
 * Falls back to the deployed Render backend URL.
 */
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://mybackend-2-zy4u.onrender.com/api";