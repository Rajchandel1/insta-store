<<<<<<< HEAD
export {default} from "../s/[slug]/page";
export const dynamic="force-dynamic";
=======
// Direct slug route → renders the storefront. Allows /candleshop instead of /s/candleshop.
// Reserved paths fall through to their dedicated routes (Next.js prefers static segments).
import StorefrontPage from "../s/[slug]/page";

export default function Page({ params }: { params: { slug: string } }) {
  return <StorefrontPage params={params} />;
}
>>>>>>> origin/main
