import type { NextRequest } from "next/server"
import { verifyToken } from "./auth"

export async function getUser(request: NextRequest) {
  try {
    const token = request.cookies.get("token")?.value

    if (!token) {
      return null
    }

    const payload = verifyToken(token)
    return payload ? payload.userId : null
  } catch (error) {
    console.error("Error getting user:", error)
    return null
  }
}
