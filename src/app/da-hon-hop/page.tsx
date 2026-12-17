import type { Metadata } from "next";

import { SiteFooter, SiteHeader } from "../site-chrome";

const PAGES = [
  {
    src: "/da-hon-hop/page-1.jpg",
    alt: "Da hỗn hợp: quy trình sáng gồm sữa rửa mặt, dưỡng ẩm, kem chống nắng; quy trình tối gồm tẩy trang, sữa rửa mặt, serum BHA/AHA Niacinamide Panthenol Hyaluronic acid Vitamin C. Gợi ý dịch vụ Hồi sinh vẻ đẹp tự nhiên, Combo chống lão hóa và Vi điểm Revital. Lưu ý mỗi làn da là một câu chuyện riêng.",
  },
] as const;

export const metadata: Metadata = {
  title: "Da hỗn hợp | Face Wash Fox",
  description:
    "Hướng dẫn chăm sóc da hỗn hợp tại Face Wash Fox: quy trình sáng và tối, gợi ý liệu trình Hồi sinh vẻ đẹp tự nhiên, Combo chống lão hóa cùng Vi điểm Revital.",
  alternates: {
    canonical: "https://facewashfox.com/da-hon-hop",
  },
};

export default function DaHonHopPage() {
  return (
    <main className="da-hon-hop-page min-h-screen bg-[#cdebf7]">
      <SiteHeader />
      <section className="px-4 pb-10 pt-[88px] md:px-8 md:pb-14 md:pt-28">
        <div className="mx-auto mb-6 max-w-[780px] text-center md:mb-8">
          <h1 className="page-section-title uppercase text-[#f05b2a]">
            Da hỗn hợp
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
              className="block h-auto w-full rounded-xl bg-white shadow-[0_10px_28px_rgba(40,80,100,0.12)]"
            />
          ))}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
