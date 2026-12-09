<<<<<<< HEAD
export {default} from "../../../s/[slug]/p/[pid]/page";
export const dynamic="force-dynamic";
=======
import ProductPage from "../../../s/[slug]/p/[pid]/page";

export default function Page({ params }: { params: { slug: string; pid: string } }) {
  return <ProductPage params={params} />;
}
>>>>>>> origin/main
