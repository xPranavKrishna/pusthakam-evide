import { expect, test } from "vitest";
import { friendlyError } from "./authErrors";

test("wrong password", () => expect(friendlyError({ code: "auth/invalid-credential" })).toMatch(/Wrong password/));
test("too many tries", () => expect(friendlyError({ code: "auth/too-many-requests" })).toMatch(/Too many/));
test("offline", () => expect(friendlyError({ code: "auth/network-request-failed" })).toMatch(/No internet/));
test("unknown error", () => expect(friendlyError(new Error("x"))).toMatch(/Could not sign in/));
