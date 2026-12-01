import { startTransition, type FormEvent } from "react";

/**
 * React 19 `<form action>` server javobidan keyin formani avtomatik tozalaydi —
 * xato chiqsa foydalanuvchi kiritgan ma'lumot yo'qoladi. Bu yordamchi formani
 * onSubmit orqali yuboradi va ma'lumotni joyida qoldiradi.
 */
export function saqlabYubor(amal: (fd: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    startTransition(() => amal(fd));
  };
}
