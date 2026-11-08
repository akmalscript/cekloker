import Link from "next/link";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="border-t border-line bg-white mt-auto no-print">
      <div className="container-page flex flex-col gap-4 py-8 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-6 md:py-10">
        <Link
          href="/"
          className="flex w-fit items-center gap-2 rounded-ctl text-lg font-extrabold tracking-tight text-navy justify-self-start"
          aria-label="CekLoker, ke beranda"
        >
          <Image src="/icon.svg" alt="" width={32} height={32} className="h-8 w-8 shrink-0" />
          <span>CekLoker</span>
        </Link>

        <p className="text-sm text-muted justify-self-center text-center">
          © 2026 Tim CekLoker
        </p>

        <nav aria-label="Tautan footer" className="justify-self-start md:justify-self-end">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold">
            <li>
              <Link
                href="/kebijakan-privasi"
                className="rounded text-muted underline-offset-4 hover:text-navy hover:underline"
              >
                Kebijakan Privasi
              </Link>
            </li>
            <li>
              <Link
                href="/syarat-layanan"
                className="rounded text-muted underline-offset-4 hover:text-navy hover:underline"
              >
                Syarat Layanan
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}

