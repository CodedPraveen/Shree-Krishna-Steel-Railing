"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Role } from "@prisma/client";
import { notificationCopy } from "@/lib/whatsapp-copy";
const adminLinks = [
  { href: "/admin/sites", label: "Sites" },
  { href: "/admin/bonuses", label: "Bonuses" },
  { href: "/admin/partners", label: "Partners" },
  { href: "/admin/content", label: "Homepage content" },
  { href: "/admin/applications", label: "Applications" },
  { href: "/admin/notifications", label: notificationCopy.title },
  { href: "/admin/users", label: "Users" },
];
export function navigationLinks(role: Role) {
  return role === Role.PARTNER
    ? [{ href: "/partner", label: "My Sites" }]
    : adminLinks;
}
export function AuthenticatedNavigation({
  role,
  name,
}: {
  role: Role;
  name: string;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [pendingApplications, setPendingApplications] = useState(0);
  const links = navigationLinks(role);
  const [pendingNotifications, setPendingNotifications] = useState(0);
  useEffect(() => {
    if (role === Role.PARTNER) return;
    const refresh = () => {
      void fetch("/api/admin/notifications?count=1")
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          if (data) setPendingNotifications(data.pendingCount);
        })
        .catch(() => {});
    };
    refresh();
    window.addEventListener("notifications-updated", refresh);
    return () => window.removeEventListener("notifications-updated", refresh);
  }, [role, path]);
  useEffect(() => {
    if (role === Role.PARTNER) return;
    void fetch("/api/admin/applications?status=PENDING")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (data) setPendingApplications(data.applications.length);
      });
  }, [role]);
  return (
    <header className="h-[52px] border-b border-border bg-card sm:h-14">
      <nav
        aria-label="Authenticated navigation"
        className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6"
      >
        <Link
          href="/"
          className="min-h-11 flex items-center font-heading text-base font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-lg"
        >
          Shree Krishna Steel Railing
        </Link>
        <button
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="min-h-11 min-w-11 rounded-lg text-xl focus-visible:outline-2 focus-visible:outline-accent sm:hidden"
        >
          ☰
        </button>
        <div
          className={`${open ? "flex" : "hidden"} absolute left-0 right-0 top-[52px] z-10 flex-col gap-1 border-b border-border bg-card p-3 sm:static sm:flex sm:flex-row sm:items-center sm:border-0 sm:bg-transparent sm:p-0`}
        >
          <div className="flex flex-col gap-1 sm:flex-row">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`min-h-11 rounded-lg px-3 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-accent ${path.startsWith(link.href) ? "bg-accent/10 text-accent" : "text-secondary hover:text-ink"}`}
              >
                {link.label}
                {link.href === "/admin/notifications" && (
                  <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-xs text-white">
                    {pendingNotifications}
                  </span>
                )}
                {link.href === "/admin/applications" &&
                  pendingApplications > 0 && (
                    <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-xs text-white">
                      {pendingApplications}
                    </span>
                  )}
              </Link>
            ))}
          </div>
          <span className="hidden text-sm text-secondary sm:block">{name}</span>
          <form action="/api/auth/logout" method="post">
            <button
              className="min-h-11 rounded-lg px-3 py-3 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-accent"
              type="submit"
            >
              Log out
            </button>
          </form>
        </div>
      </nav>
    </header>
  );
}
