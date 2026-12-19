"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/api";
import { logout } from "@/lib/session";
import { Member } from "@/lib/types";

const TYPE_LABEL: Record<string, string> = {
  STUDENT: "Sinh vien",
  LECTURER: "Giang vien",
  LIBRARIAN: "Thu thu",
};

export function TopBar({ member }: { member: Member }) {
  const router = useRouter();

  function onLogout() {
    logout();
    router.push("/");
  }

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-3">
        <span className="font-semibold">Thu vien Hoa Sen</span>

        <nav className="flex gap-4 text-sm">
          <Link
            href="/catalog"
            id="nav-catalog"
            className="text-muted-foreground hover:text-foreground"
          >
            Danh muc sach
          </Link>
          <Link
            href="/loans"
            id="nav-loans"
            className="text-muted-foreground hover:text-foreground"
          >
            Phieu dang muon
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-3 text-sm">
          <span id="current-member" data-member-id={member.memberId}>
            {member.fullName}
          </span>
          <Badge variant="secondary" id="member-type">
            {TYPE_LABEL[member.type] ?? member.type}
          </Badge>
          <span id="unpaid-fee" className="text-muted-foreground">
            No phi: {money(member.unpaidFee)}
          </span>
          <Button variant="outline" size="sm" id="btn-logout" onClick={onLogout}>
            Dang xuat
          </Button>
        </div>
      </div>
    </header>
  );
}
