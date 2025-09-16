// layout.tsx
import { Suspense } from "react";
import LayoutContent from "./layout-content";
import Loading from "./loading";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Loading />}>
      <LayoutContent>{children}</LayoutContent>
    </Suspense>
  );
}
