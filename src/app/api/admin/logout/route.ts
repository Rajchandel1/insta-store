import { clearAdminSessionCookie } from "@/server/auth/admin-session";
import { respond, sameOrigin } from "@/server/http/errors";

export async function POST(req: Request) {
  const response = await respond(async () => {
    sameOrigin(req);
    return { ok: true };
  });
  response.headers.append("Set-Cookie", clearAdminSessionCookie());
  return response;
}
