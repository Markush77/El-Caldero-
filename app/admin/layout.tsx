import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Administración · El Caldero",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-full bg-carbon">{children}</div>;
}
