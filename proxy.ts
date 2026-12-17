import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware();

// Clerk guards only the owner's pages; public pages and the chat API never call
// auth(), so running it there was pure latency.
export const config = {
  matcher: ["/dashboard(.*)", "/sign-in(.*)"],
};
