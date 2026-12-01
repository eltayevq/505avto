/** Sahifa yuklanayotganda ko'rinadigan yengil skelet */
export function Yuklanmoqda({ qatorlar = 4 }: { qatorlar?: number }) {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-4 pt-6 md:pt-12" aria-busy="true" aria-label="Yuklanmoqda">
      <div className="h-10 w-2/3 max-w-md rounded-xl bg-sirt" />
      <div className="mt-3 h-5 w-1/3 max-w-xs rounded-lg bg-sirt" />
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: qatorlar }).map((_, i) => (
          <div key={i} className="h-36 rounded-karta bg-sirt" />
        ))}
      </div>
    </div>
  );
}
