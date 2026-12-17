import type { Metadata } from "next";

import { SiteFooter, SiteHeader } from "../site-chrome";

const PAGES = [
  {
    src: "/da-nhon/page-1.jpg",
    alt: "Da nhờn: quy trình sáng gồm sữa rửa mặt dạng gel, dưỡng ẩm dạng gel, kem chống nắng; quy trình tối gồm tẩy trang Micellar, sữa rửa mặt gel có hoặc không có BHA-LHA, tẩy tế bào chết 1–2 lần/tuần, serum BHA Niacinamide Vitamin C Zinc, dưỡng ẩm dạng gel. Gợi ý dịch vụ Peel da dịu nhẹ, MS Glowrex và Vi điểm PDRN Concentrate. Lưu ý mỗi làn da là một câu chuyện riêng.",
  },
] as const;

export const metadata: Metadata = {
  title: "Da nhờn | Face Wash Fox",
  description:
    "Hướng dẫn chăm sóc da nhờn tại Face Wash Fox: quy trình sáng và tối, gợi ý liệu trình Peel da dịu nhẹ, MS Glowrex cùng Vi điểm PDRN Concentrate.",
  alternates: {
    canonical: "https://facewashfox.com/da-nhon",
  },
};

export default function DaNhonPage() {
  return (
    <main className="da-nhon-page min-h-screen bg-[#fff8d6]">
      <SiteHeader />
      <section className="px-4 pb-10 pt-[88px] md:px-8 md:pb-14 md:pt-28">
        <div className="mx-auto mb-6 max-w-[780px] text-center md:mb-8">
          <h1 className="page-section-title uppercase text-[#f05b2a]">
            Da nhờn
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
              className="block h-auto w-full rounded-xl bg-white shadow-[0_10px_28px_rgba(80,40,10,0.12)]"
            />
          ))}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
