import Link from "next/link";
import { Karta, tugma } from "@/components/ui";
import { chiqishAmali } from "@/actions/kirish";

/** Panelga kira olmaganlar uchun: kirish, ruxsat yo'qligi yoki admin paroli */
export function PanelYopiq({
  belgi,
  sarlavha,
  matn,
  kirishManzili,
  chiqishBor,
  havola,
  children,
}: {
  belgi: React.ReactNode;
  sarlavha: string;
  matn: string;
  kirishManzili?: string;
  chiqishBor?: boolean;
  havola?: { href: string; matn: string };
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <Karta className="p-6 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-fon">{belgi}</span>
        <h1 className="mt-4 text-xl font-medium">{sarlavha}</h1>
        <p className="mt-1 text-sm text-xira">{matn}</p>
        {children}
        {kirishManzili && (
          <Link href={kirishManzili} className={tugma("asosiy", "md", "mt-5 w-full")}>
            Kirish
          </Link>
        )}
        {havola && (
          <Link href={havola.href} className={tugma("ikkilamchi", "md", "mt-3 w-full")}>
            {havola.matn}
          </Link>
        )}
        {chiqishBor && (
          <form action={chiqishAmali} className="mt-3">
            <button className="text-sm text-xira hover:text-siyoh">Boshqa raqam bilan kirish</button>
          </form>
        )}
      </Karta>
    </div>
  );
}
