/** Huquqiy matnlar uchun oddiy sahifa ko'rinishi */
export function HujjatSahifa({ sarlavha, yangilangan, bolimlar }: { sarlavha: string; yangilangan: string; bolimlar: { s: string; m: string[] }[] }) {
  return (
    <article className="mx-auto max-w-2xl px-4 pt-6 md:pt-12">
      <h1 className="text-[34px] font-medium leading-tight tracking-tight md:text-5xl">{sarlavha}</h1>
      <p className="mt-2 text-sm text-xira">Oxirgi yangilanish: {yangilangan}</p>
      <div className="mt-8 space-y-8">
        {bolimlar.map((b, i) => (
          <section key={b.s}>
            <h2 className="text-lg font-medium">
              {i + 1}. {b.s}
            </h2>
            <div className="mt-2 space-y-2 text-[15px] leading-relaxed text-xira">
              {b.m.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
