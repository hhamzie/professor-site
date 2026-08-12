import type { Metadata } from "next";
import AdminAccessPage from "@/components/AdminAccessPage";

export const metadata: Metadata = {
  title: "Faculty administration",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminAccessPage />;
}
