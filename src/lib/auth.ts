"use client";
import { useSyncExternalStore } from "react";
import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { getAuthClient } from "./firebase";

// One shared family login. The email is hidden from the screen, people only type the password.
const FAMILY_EMAIL = process.env.NEXT_PUBLIC_FAMILY_EMAIL ?? "";
const ON = process.env.NEXT_PUBLIC_AUTH_MODE === "password";

let user: User | null | undefined; // undefined = still checking
let started = false;
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  if (ON && !started) {
    started = true;
    onAuthStateChanged(getAuthClient(), (u) => { user = u; listeners.forEach((f) => f()); });
  }
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

export const useAuthUser = () => useSyncExternalStore(subscribe, () => user, () => undefined);
export const currentUser = () => user ?? null;
export const familyEmail = () => FAMILY_EMAIL;

export const signInFamily = (password: string) => signInWithEmailAndPassword(getAuthClient(), FAMILY_EMAIL, password);
export const signOutFamily = () => signOut(getAuthClient());
export const sendReset = () => sendPasswordResetEmail(getAuthClient(), FAMILY_EMAIL);
