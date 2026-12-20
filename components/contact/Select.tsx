"use client";

import { useEffect, useId, useRef, useState } from "react";

type Props = {
  name: string;
  label: string;
  placeholder: string;
  options: string[];
};

// Custom listbox. A hidden input carries the value and the native "required" check.
export default function Select({ name, label, placeholder, options }: Props) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const choose = (option: string) => {
    setValue(option);
    setInvalid(false);
    setOpen(false);
    root.current?.querySelector("button")?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = options.length - 1;
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setActive(Math.max(options.indexOf(value), 0));
        setOpen(true);
      } else {
        setActive((i) => Math.min(Math.max(i + (event.key === "ArrowDown" ? 1 : -1), 0), last));
      }
    } else if (event.key === "Home" || event.key === "End") {
      if (open) {
        event.preventDefault();
        setActive(event.key === "Home" ? 0 : last);
      }
    } else if ((event.key === "Enter" || event.key === " ") && open) {
      event.preventDefault();
      choose(options[active]);
    }
  };

  return (
    <div ref={root} className="relative" onKeyDown={onKeyDown}>
      <span id={`${id}-label`} className="block font-mono text-sm text-mute">
        {label}
      </span>
      {/* Carries the value and the native required check; focus is handed to the button */}
      <input
        ref={field}
        name={name}
        value={value}
        required
        tabIndex={-1}
        aria-hidden="true"
        onChange={() => {}}
        onInvalid={() => setInvalid(true)}
        onFocus={() => root.current?.querySelector("button")?.focus()}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0"
      />
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => {
          setActive(Math.max(options.indexOf(value), 0));
          setOpen((o) => !o);
        }}
        className={`mt-2 flex w-full items-center justify-between gap-4 border-b py-3 text-left transition-colors focus:outline-none focus-visible:border-accent ${
          open ? "border-accent" : invalid ? "border-red-400" : "border-line"
        }`}
      >
        <span id={`${id}-value`} className={value ? "text-paper" : "text-mute"}>
          {value || placeholder}
        </span>
        <svg
          viewBox="0 0 12 8"
          aria-hidden="true"
          className={`h-2 w-3 shrink-0 text-accent transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path d="M1 1.5 6 6.5 11 1.5" />
        </svg>
      </button>

      <ul
        id={`${id}-list`}
        role="listbox"
        aria-labelledby={`${id}-label`}
        className={`absolute inset-x-0 top-full z-20 mt-1 border border-line bg-ink py-2 shadow-[0_24px_48px_-12px_rgb(0_0_0/0.8)] transition-[opacity,translate] duration-200 ${
          open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"
        }`}
      >
        {options.map((option, i) => (
          <li
            key={option}
            role="option"
            aria-selected={option === value}
            onPointerEnter={() => setActive(i)}
            onClick={() => choose(option)}
            className={`flex cursor-pointer items-center justify-between gap-4 px-4 py-3 font-mono text-sm transition-colors ${
              i === active ? "bg-plum text-paper" : "text-mute"
            } ${option === value ? "text-accent" : ""}`}
          >
            {option}
            {option === value && <span aria-hidden="true">●</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
