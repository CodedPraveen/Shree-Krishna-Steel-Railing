"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
export function Breadcrumb({ role }: { role: "OWNER" | "ADMIN" | "PARTNER" }) {
  const path = usePathname();
  const [customer, setCustomer] = useState("");
  const parts = path.split("/").filter(Boolean);
  useEffect(() => {
    const match = path.match(/^\/admin\/sites\/([^/]+)$/);
    if (match && match[1] !== "new")
      fetch(`/api/admin/sites/${match[1]}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => setCustomer(d?.site?.customerName ?? match[1]));
  }, [path]);
  let items: { href?: string; label: string }[] = [];
  if (role === "PARTNER")
    items = [{ href: "/", label: "Home" }, { label: "My Sites" }];
  else if (path.startsWith("/admin/sites/new"))
    items = [
      { href: "/", label: "Home" },
      { href: "/admin/sites", label: "Sites" },
      { label: "Add site" },
    ];
  else if (path.startsWith("/admin/sites/"))
    items = [
      { href: "/", label: "Home" },
      { href: "/admin/sites", label: "Sites" },
      { label: customer || parts.at(-1) || "Site" },
    ];
  else if (path.startsWith("/admin/bonuses"))
    items = [{ href: "/", label: "Home" }, { label: "Bonuses" }];
  else if (path.startsWith("/admin/partners"))
    items = [{ href: "/", label: "Home" }, { label: "Partners" }];
  else if (path.startsWith("/admin/users"))
    items = [{ href: "/", label: "Home" }, { label: "Users" }];
  else items = [{ href: "/", label: "Home" }];
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-y-1 text-[13px] text-secondary"
    >
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} className="flex items-center">
          {i > 0 && <span className="mx-2">/</span>}
          {item.href ? (
            <Link
              className="rounded focus-visible:outline-2 focus-visible:outline-accent hover:text-accent"
              href={item.href}
            >
              {item.label}
            </Link>
          ) : (
            <span>{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
