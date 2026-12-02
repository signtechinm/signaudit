import { AlertCircle, LogIn } from "lucide-react";

import { loginAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const hasError = params.error === "invalid";

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <p className="text-sm font-semibold uppercase text-teal-700">
            SignTech
          </p>
          <CardTitle>Sign in</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={loginAction} className="grid gap-4">
            {hasError ? (
              <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 size-4" />
                Invalid email or password.
              </div>
            ) : null}
            <label className="grid gap-2 text-sm font-medium">
              Email
              <Input
                defaultValue="admin@signtech.local"
                name="email"
                required
                type="email"
              />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Password
              <Input
                defaultValue="SignTech@12345"
                name="password"
                required
                type="password"
              />
            </label>
            <Button type="submit">
              <LogIn />
              Sign in
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
