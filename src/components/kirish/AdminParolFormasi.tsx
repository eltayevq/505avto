"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { saqlabYubor } from "@/lib/forma";
import { adminParolKirit } from "@/actions/kirish";
import { inputKlass, tugma } from "@/components/ui";

export function AdminParolFormasi() {
  const [h, amal, kutish] = useActionState<{ xato?: string }, FormData>(adminParolKirit, {});
  return (
    <form onSubmit={saqlabYubor(amal)} className="mt-5 space-y-3 text-left">
      <input name="parol" type="password" autoComplete="current-password" required autoFocus placeholder="Admin paroli" className={inputKlass} />
      {h.xato && <p className="text-sm text-qizil">{h.xato}</p>}
      <button disabled={kutish} className={tugma("asosiy", "md", "w-full")}>
        {kutish && <Loader2 size={16} className="animate-spin" />} Tasdiqlash
      </button>
    </form>
  );
}
