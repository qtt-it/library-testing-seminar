import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Phieu dang muon",
  description:
    "Xem phieu dang muon, gia han va uoc tinh phi tra tre.",
};

export default function LoansLayout({ children }: LayoutProps<"/loans">) {
  return children;
}
