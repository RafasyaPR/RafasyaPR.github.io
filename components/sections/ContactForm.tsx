"use client";
import { useState, type FormEvent } from "react";
import { isEmail } from "@/lib/utils";
export default function ContactForm() {
  const [err, setErr] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const name = String(f.get("name") ?? "").trim(), email = String(f.get("email") ?? "").trim(), body = String(f.get("message") ?? "").trim();
    const er: Record<string, string> = {};
    if (!name) er.name = "Name is required.";
    if (!isEmail(email)) er.email = "Enter a valid email.";
    if (body.length < 10) er.message = "Message must be at least 10 characters.";
    setErr(er);
    if (Object.keys(er).length) return setMsg("");

    setMsg("Sending...");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: "85848084-00f7-42c1-acf4-4f37a5834c57",
          subject: "Portfolio message from " + name,
          name,
          email,
          message: body,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setMsg("Message sent. Thank you!");
      form.reset();
    } catch {
      setMsg("Failed to send. Please try again.");
    }
  }
  const field = "w-full bg-tva-char border rule px-3 min-h-11 font-mono text-sm focus:border-tva-orange outline-none";
  return (
    <form onSubmit={submit} noValidate className="panel border rule p-6 space-y-4">
      {(["name", "email", "message"] as const).map((k) => (
        <div key={k}>
          <label htmlFor={k} className="label block mb-1">{k}</label>
          {k === "message" ? <textarea id={k} name={k} rows={5} className={`${field} py-2`} aria-invalid={!!err[k]} aria-describedby={`${k}-e`} />
            : <input id={k} name={k} type={k === "email" ? "email" : "text"} className={field} aria-invalid={!!err[k]} aria-describedby={`${k}-e`} />}
          <p id={`${k}-e`} role="alert" className="text-xs text-tva-orange mt-1">{err[k]}</p>
        </div>
      ))}
      <button type="submit" className="inline-flex items-center min-h-11 px-6 font-mono text-xs tracking-[.18em] border border-tva-orange bg-tva-orange text-tva-char hover:bg-transparent hover:text-tva-orange transition-colors">SEND MESSAGE</button>
      <p role="status" className="text-xs text-tva-gold">{msg}</p>
    </form>
  );
}
