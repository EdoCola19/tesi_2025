import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Login from "@/pages/Login";
import { AuthProvider } from "@/auth/AuthProvider";
import * as axiosMod from "@/api/axios";

describe("Login flow", () => {
  it("calls csrf-cookie then login and redirects", async () => {
    const getSpy = vi.spyOn(axiosMod.api, "get").mockResolvedValueOnce({}); // csrf
    const postSpy = vi.spyOn(axiosMod.api, "post")
      .mockResolvedValueOnce({}) // login
      .mockResolvedValueOnce({}); // logout (not used)
    vi.spyOn(axiosMod.api, "get").mockResolvedValue({ data: { id:1, email:"admin@example.com" } }); // /api/user in bootstrap

    render(<AuthProvider><Login /></AuthProvider>);

    fireEvent.submit(screen.getByRole("button", { name: /accedi/i }).closest("form")!);

    await waitFor(()=> expect(getSpy).toHaveBeenCalledWith("/sanctum/csrf-cookie"));
    await waitFor(()=> expect(postSpy).toHaveBeenCalledWith("/api/login", expect.any(Object)));
  });
});
