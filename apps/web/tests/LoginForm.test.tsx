import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

const loginAction = vi.fn();

vi.mock("@/app/login/actions", () => ({
  loginAction: (...args: unknown[]) => loginAction(...args),
}));

const { LoginForm } = await import("@/app/login/LoginForm");

describe("LoginForm", () => {
  test("renderiza os campos de e-mail e senha com labels acessíveis", () => {
    render(<LoginForm />);

    expect(screen.getByLabelText("E-mail")).toBeInTheDocument();
    expect(screen.getByLabelText("Senha")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entrar" })).toBeInTheDocument();
  });

  test("envia e-mail e senha preenchidos ao confirmar", async () => {
    loginAction.mockResolvedValue({});
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(screen.getByLabelText("E-mail"), "secretaria@escola.local");
    await user.type(screen.getByLabelText("Senha"), "minha-senha");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(loginAction).toHaveBeenCalled();
    const formData = loginAction.mock.calls[0][1] as FormData;
    expect(formData.get("email")).toBe("secretaria@escola.local");
    expect(formData.get("senha")).toBe("minha-senha");
  });

  test("exibe a mensagem de erro retornada pela action", async () => {
    loginAction.mockResolvedValue({ error: "E-mail ou senha incorretos." });
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(screen.getByLabelText("E-mail"), "secretaria@escola.local");
    await user.type(screen.getByLabelText("Senha"), "senha-errada");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("E-mail ou senha incorretos.")).toBeInTheDocument();
  });
});
