"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { z } from "zod";
import { toast } from "sonner";
import { enquiry, type Row } from "@/lib/forms";
import { ArrowUpRight } from "lucide-react";
export default function Contact({ services }: { services: Row[] }) {
  const key = useSearchParams().get("service");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setError,
  } = useForm<z.infer<typeof enquiry>>({
    resolver: zodResolver(enquiry),
    defaultValues: { serviceId: services.find((s) => s.id === key)?.id || "" },
  });
  return (
    <form
      className="form contactForm"
      noValidate
      onSubmit={handleSubmit(async (data) => {
        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          const result = await res.json();
          if (!res.ok) throw Error(result.error);
          reset();
          toast.success("Thank you. Your enquiry has been received.");
        } catch (e) {
          const message = e instanceof Error ? e.message : "Please try again.";
          setError("root", { message });
          toast.error(message);
        }
      })}
    >
      {(
        ["name", "email", "company", "serviceId", "subject", "message"] as const
      ).map((f, i) => (
        <label key={f}>
          {
            [
              "Full name",
              "Email address",
              "Company or organization (optional)",
              "Service required",
              "Subject",
              "Message",
            ][i]
          }
          {f === "serviceId" ? (
            <select {...register(f)}>
              <option value="">Select a service</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          ) : f === "message" ? (
            <textarea rows={5} {...register(f)} />
          ) : (
            <input
              type={f === "email" ? "email" : "text"}
              autoComplete={["name", "email", "organization"][i] || "off"}
              {...register(f)}
            />
          )}
          <small role="alert">{errors[f]?.message}</small>
        </label>
      ))}
      <input hidden tabIndex={-1} autoComplete="off" {...register("website")} />
      <label className="check">
        <input type="checkbox" {...register("consent")} />I agree to storage of
        these details so Sanskar can respond to my enquiry.
      </label>
      <small role="alert">
        {errors.consent?.message || errors.root?.message}
      </small>
      <button className="btn" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send enquiry"}
        <ArrowUpRight size={17} />
      </button>
    </form>
  );
}
