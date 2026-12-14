"use client";
import { useEffect } from "react";
import { useTextPref } from "@/lib/local";

// Applies the text size choice to the whole page (also on the password screen)
export default function TextSize() {
  const pref = useTextPref();
  useEffect(() => {
    if (pref === "auto") document.documentElement.removeAttribute("data-text");
    else document.documentElement.setAttribute("data-text", pref);
  }, [pref]);
  return null;
}
