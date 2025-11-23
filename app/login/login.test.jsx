import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LoginPage from "./page";
import { AuthProvider } from "@/lib/auth-context";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/login",
  useSearchParams: () => new URLSearchParams(),
}));

const mockLogin = vi.fn();

vi.mock("@/lib/auth-context", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useAuth: () => ({
      login: mockLogin,
      user: null,
      loading: false,
    }),
  };
});

describe("LoginPage (Integration Test)", () => {
  it("should render login form correctly", () => {
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    expect(screen.getByText(/Selamat Datang/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText("admin@stis.ac.id")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /LOG IN/i })).toBeInTheDocument();
  });

  it("should call manual login function on submit", async () => {
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    const emailInput = screen.getByPlaceholderText("admin@stis.ac.id");
    const passwordInput = screen.getByPlaceholderText(/password/i);
    const submitButton = screen.getByRole("button", { name: /LOG IN/i });

    fireEvent.change(emailInput, { target: { value: "admin@stis.ac.id" } });
    fireEvent.change(passwordInput, { target: { value: "admin123" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith("admin@stis.ac.id", "admin123");
    });
  });

  it("should call login function with mock data on SSO button click", async () => {
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    const ssoButton = screen.getByText(/Masuk dengan Akun STIS/i);
    fireEvent.click(ssoButton);

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith("222310001@stis.ac.id", "Nadia Nisrina");
    });
  });
});
