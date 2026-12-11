"use client";
import { useAccess } from "@/lib/access";

export default function EditGate({ children }: { children: React.ReactNode }) {
  return useAccess().canEdit ? <>{children}</> : null;
}
