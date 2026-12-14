"use client";
import { useEffect } from "react";
import { AUTH_MODE } from "@/lib/access";
import { useAuthUser } from "@/lib/auth";
import { useLargeText } from "@/lib/local";

// Large text applies only inside the library, never on the password screen
export default function TextSize() {
  const large = useLargeText();
  const user = useAuthUser();
  const inside = AUTH_MODE === "off" || !!user;
  useEffect(() => {
    if (large && inside) document.documentElement.setAttribute("data-text", "large");
    else document.documentElement.removeAttribute("data-text");
  }, [large, inside]);
  return null;
}
