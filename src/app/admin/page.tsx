import Link from "next/link";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { requireRole } from "@/server/auth/authorization";
export default async function AdminPage(){const user=await requireRole([Role.OWNER,Role.ADMIN]).catch(()=>null);if(!user)redirect("/login");return <main className="mx-auto min-h-screen max-w-5xl px-6 py-10"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-600">SteelRail / Admin</p><h1 className="mt-3 text-4xl font-semibold text-slate-950">Foundation dashboard</h1><p className="mt-3 text-slate-600">Signed in as {user.name}. Phase 1 administration is ready.</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/admin/users" className="rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white">Manage users</Link><Link href="/admin/partners" className="rounded-xl border border-slate-300 px-5 py-3 font-semibold">Manage partners</Link></div></main>;}
