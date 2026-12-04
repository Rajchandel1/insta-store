// Direct slug route → renders the storefront. Allows /candleshop instead of /s/candleshop.
// Reserved paths fall through to their dedicated routes (Next.js prefers static segments).
import StorefrontPage from "../s/[slug]/page";

export default function Page({ params }: { params: { slug: string } }) {
  return <StorefrontPage params={params} />;
}
