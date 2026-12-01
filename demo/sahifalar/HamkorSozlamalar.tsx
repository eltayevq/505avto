import { useFoydalanuvchi } from "../foydalanuvchi";
import { JadvalSozlamalari } from "./JadvalSozlamalari";

export function HamkorSozlamalar() {
  const f = useFoydalanuvchi();
  return (
    <div>
      <h1 className="mb-5 text-2xl font-semibold tracking-tight">Vaqt va jadval</h1>
      <JadvalSozlamalari joyId={f.hamkorJoyId!} />
    </div>
  );
}
