"use client";

import StoreTemplate from "@/components/StoreTemplate";
import { useLivePublicStore } from "@/lib/useLivePublicStore";
import type { Store } from "@/lib/store";

export default function PublicStorefront({ initial }: { initial: Store }) {
  const { store } = useLivePublicStore(initial);
  return <StoreTemplate store={store} />;
}
