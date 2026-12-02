import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { requireRole } from "@/server/auth/authorization";
export default async function PartnerPage(){const user=await requireRole(Role.PARTNER).catch(()=>null);if(!user)redirect("/login");return <main className="mx-auto min-h-screen max-w-5xl px-6 py-10"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-600">SteelRail</p><h1 className="mt-3 text-4xl font-semibold text-slate-950">Dashboard</h1><p className="mt-3 text-slate-600">Welcome, {user.name}. Your partner dashboard will be available in Phase 2.</p><div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-slate-600">Phase 1 placeholder: secure partner area is ready.</div></main>;}
