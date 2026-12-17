"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { login } from "@/lib/forms";
import { Brand } from "../brand";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { request } from "./request";
export default function Login() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof login>>({ resolver: zodResolver(login) });
  return (
    <div className="login">
      <form
        className="form panel"
        onSubmit={handleSubmit(async (data) => {
          try {
            await request("auth/login", data);
            location.replace("/admin");
          } catch (e) {
            setError("root", { message: (e as Error).message });
          }
        })}
      >
        <Brand name="Portfolio studio" />
        <h1>Sign in</h1>
        <label>
          Email
          <Input type="email" autoComplete="username" {...register("email")} />
        </label>
        <label>
          Password
          <Input
            type="password"
            autoComplete="current-password"
            {...register("password")}
          />
        </label>
        <small role="alert">
          {errors.email?.message ||
            errors.password?.message ||
            errors.root?.message}
        </small>
        <Button disabled={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </div>
  );
}
