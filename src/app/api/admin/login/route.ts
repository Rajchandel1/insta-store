import { z } from "zod";
import { adminSessionCookie, verifyAdminCredentials } from "@/server/auth/admin-session";
import { body, HttpError, respond, sameOrigin } from "@/server/http/errors";
import { limit } from "@/server/services/public";

const credentials = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(512),
});

export async function POST(req: Request) {
  const response = await respond(async () => {
    sameOrigin(req);
    await limit(req, "admin-login", 10);
    const input = credentials.parse(await body(req));
    if (!verifyAdminCredentials(input.email, input.password)) {
      throw new HttpError(401, "Email or password is incorrect");
    }
    return { ok: true };
  });
  if (response.ok) response.headers.append("Set-Cookie", adminSessionCookie());
  return response;
}
