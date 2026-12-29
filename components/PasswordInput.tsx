"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { commonText } from "@/lib/text";

export default function PasswordInput(
  props: React.InputHTMLAttributes<HTMLInputElement>
) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        type={show ? "text" : "password"}
        className="input pr-12"
      />
      <button
        type="button"
        onClick={() => setShow((value) => !value)}
        aria-label={show ? commonText.hidePassword : commonText.showPassword}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted transition hover:text-brand-900"
      >
        {show ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  );
}