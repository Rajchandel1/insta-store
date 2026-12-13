import {auth} from "@/server/auth/config";
import {readSeller} from "@/server/services/stores";
import {redirect} from "next/navigation";
import ClientLayout from "./ClientLayout";
import StoreGate from "@/components/StoreGate";
import SuspendedShopNotice from "@/components/SuspendedShopNotice";
import type {Store} from "@/lib/store";
export default async function Layout({children}:{children:React.ReactNode}){const session=await auth();const id=(session?.user as {id?:string}|undefined)?.id;if(!id)redirect("/signin");const store=await readSeller(id);if(!store)redirect("/onboarding/shop");if(store.suspended)return <SuspendedShopNotice/>;if(!store.published)redirect("/onboarding/theme");return <StoreGate initial={store as unknown as Store|null}><ClientLayout>{children}</ClientLayout></StoreGate>;}
