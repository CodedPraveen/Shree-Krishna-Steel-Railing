import { ReactNode } from "react";
import { Role } from "@prisma/client";
import { AuthenticatedNavigation } from "@/components/AuthenticatedNavigation";
import { Breadcrumb } from "@/components/Breadcrumb";
export function AuthenticatedShell({
  role,
  name,
  children,
}: {
  role: Role;
  name: string;
  children: ReactNode;
}) {
  return (
    <>
      <AuthenticatedNavigation role={role} name={name} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="py-3">
          <Breadcrumb role={role} />
        </div>
        {children}
      </div>
    </>
  );
}
