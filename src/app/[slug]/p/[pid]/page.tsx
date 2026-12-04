import ProductPage from "../../../s/[slug]/p/[pid]/page";

export default function Page({ params }: { params: { slug: string; pid: string } }) {
  return <ProductPage params={params} />;
}
