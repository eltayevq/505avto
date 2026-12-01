import { joriyFoydalanuvchi } from "@/lib/testRejim";
import { JadvalSozlamalari } from "@/components/jadval/JadvalSozlamalari";

export const metadata = { title: "Vaqt va jadval" };

export default async function HamkorSozlamalar() {
  const f = await joriyFoydalanuvchi();
  return (
    <div>
      <h1 className="mb-5 text-2xl font-semibold tracking-tight">Vaqt va jadval</h1>
      <JadvalSozlamalari joyId={f.hamkorJoyId!} />
    </div>
  );
}
