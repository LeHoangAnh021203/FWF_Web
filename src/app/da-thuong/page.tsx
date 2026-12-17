import type { Metadata } from "next";

import { SiteFooter, SiteHeader } from "../site-chrome";

const PAGES = [
  {
    src: "/da-thuong/page-1.jpg",
    alt: "Da thường: quy trình sáng gồm sữa rửa mặt, toner, dưỡng ẩm, chống nắng; quy trình tối gồm tẩy trang, sữa rửa mặt, serum PDRN Vitamin C Hyaluronic acid, dưỡng ẩm. Gợi ý dịch vụ MS PDRN, Vi điểm Hyal Power và các combo toàn diện. Lưu ý mỗi làn da là một câu chuyện riêng.",
  },
] as const;

export const metadata: Metadata = {
  title: "Da thường | Face Wash Fox",
  description:
    "Hướng dẫn chăm sóc da thường tại Face Wash Fox: quy trình sáng và tối, gợi ý liệu trình MS PDRN, Vi điểm Hyal Power cùng các combo toàn diện.",
  alternates: {
    canonical: "https://facewashfox.com/da-thuong",
  },
};

export default function DaThuongPage() {
  return (
    <main className="da-thuong-page min-h-screen bg-[#fde8d4]">
      <SiteHeader />
      <section className="px-4 pb-10 pt-[88px] md:px-8 md:pb-14 md:pt-28">
        <div className="mx-auto mb-6 max-w-[780px] text-center md:mb-8">
          <h1 className="page-section-title uppercase text-[#f05b2a]">
            Da thường
          </h1>
          <p className="page-section-lead mt-2 font-medium text-[#4a3428]">
            Quy trình skincare sáng – tối và gợi ý liệu trình Face Wash Fox
          </p>
        </div>

        <div className="mx-auto flex w-full max-w-[320px] flex-col gap-4 md:max-w-[360px] md:gap-5 lg:max-w-[780px]">
          {PAGES.map((page) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={page.src}
              src={page.src}
              alt={page.alt}
              className="block h-auto w-full rounded-xl bg-[#fff6ee] shadow-[0_10px_28px_rgba(80,40,10,0.12)]"
            />
          ))}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
