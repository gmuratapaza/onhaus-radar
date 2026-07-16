import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { Logo } from "@/components/brand/logo";

export const metadata: Metadata = {
  title: "Entrar — On'Haus Radar",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-foreground p-12 text-background lg:flex">
        <Logo variant="horizontal" priority className="w-44" />
        <div className="max-w-sm">
          <p className="font-heading text-3xl leading-snug italic">
            &ldquo;Inteligência de mercado para quem já lidera o mercado.&rdquo;
          </p>
          <p className="mt-6 text-sm tracking-wide text-background/60 uppercase">
            Radar de oportunidades · On&apos;Haus
          </p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="mb-10 flex flex-col items-start gap-6 lg:hidden">
            <Logo variant="horizontal" priority className="w-40" />
          </div>
          <h1 className="font-heading text-2xl">Acessar o painel</h1>
          <p className="mt-1.5 mb-8 text-sm text-muted-foreground">
            Entre com as credenciais fornecidas pelo administrador.
          </p>
          <LoginForm next={next} />
        </div>
      </div>
    </div>
  );
}
