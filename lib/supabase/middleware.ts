import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  // Authentication will be handled at the page level instead
  return NextResponse.next({
    request,
  })
}
