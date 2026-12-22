"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { contact } from "@/content/home";
import Select from "./Select";

const control =
  "mt-2 block w-full border-b border-line bg-transparent py-3 text-paper transition-colors focus:border-accent focus:outline-none user-invalid:border-red-400 max-lg:text-base"; // under 16px, iOS zooms on focus
const label = "block font-mono text-sm text-mute";

export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const thanks = useRef<HTMLDivElement>(null);
  const f = contact.fields;

  return (
    // Form and message share one grid cell, so the panel never changes height
    <div className="grid border border-line bg-ink/80 p-10 backdrop-blur-sm max-md:p-5">
      <form
        className={`grid gap-8 [grid-area:1/1] ${sent ? "invisible" : ""}`}
        aria-hidden={sent}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(true);
          // Wait for the message to become visible before focusing it
          requestAnimationFrame(() => thanks.current?.focus());
        }}
      >
        <label className={label}>
          {f.name}
          <input name="name" type="text" required autoComplete="name" className={control} />
        </label>
        <label className={label}>
          {f.email}
          <input name="email" type="email" required autoComplete="email" className={control} />
        </label>
        <div className="grid grid-cols-2 gap-8 max-md:grid-cols-1">
          <Select
            name="service"
            label={f.service}
            placeholder={contact.placeholder}
            options={contact.services}
          />
          <Select
            name="budget"
            label={f.budget}
            placeholder={contact.placeholder}
            options={contact.budgets}
          />
        </div>
        <label className={label}>
          {f.message}
          <textarea name="message" required rows={4} className={`${control} resize-none`} />
        </label>
        <button
          type="submit"
          className="btn-glow justify-self-start px-8 py-4 font-mono font-bold"
        >
          {contact.submit}
        </button>
      </form>

      <div
        ref={thanks}
        tabIndex={-1}
        aria-live="polite"
        className={`content-center [grid-area:1/1] focus:outline-none max-lg:content-end ${sent ? "" : "invisible"}`}
      >
        {sent && (
          <>
            <h2 className="font-mono text-title font-bold tracking-tight">{contact.success.title}</h2>
            <p className="mt-6 max-w-[34ch] text-lead text-mute">{contact.success.text}</p>
            <Link
              href="/"
              className="mt-10 inline-block font-mono text-accent underline underline-offset-4 hover:text-paper max-lg:py-3"
            >
              {contact.success.back}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
