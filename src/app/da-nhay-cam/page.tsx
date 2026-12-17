import type { Metadata } from "next";

import { SiteFooter, SiteHeader } from "../site-chrome";

const PAGES = [
  {
    src: "/da-nhay-cam/page-1.jpg?v=2",
    alt: "Da nhạy cảm: quy trình sáng gồm sữa rửa mặt không chứa hoạt chất treatment, dưỡng ẩm, chống nắng vật lý mỏng nhẹ; quy trình tối gồm tẩy trang da nhạy cảm, sữa rửa mặt dịu nhẹ, serum Panthenol PDRN Hyaluronic acid Adenosine Niacinamide, dưỡng ẩm Hyaluronic acid Panthenol Bisabolol, treatment khác nếu da có mụn hoặc nốt đỏ hồng ban. Gợi ý dịch vụ Làm dịu da, Làm dịu da chuyên sâu và Làm dịu và chăm sóc da mụn. Lưu ý mỗi làn da là một câu chuyện riêng.",
  },
] as const;

export const metadata: Metadata = {
  title: "Da nhạy cảm | Face Wash Fox",
  description:
    "Hướng dẫn chăm sóc da nhạy cảm tại Face Wash Fox: quy trình sáng và tối, gợi ý liệu trình làm dịu da, làm dịu da chuyên sâu cùng làm dịu và chăm sóc da mụn.",
  alternates: {
    canonical: "https://facewashfox.com/da-nhay-cam",
  },
};

export default function DaNhayCamPage() {
  return (
    <main className="da-nhay-cam-page min-h-screen bg-[#f8eef8]">
      <SiteHeader />
      <section className="px-4 pb-10 pt-[88px] md:px-8 md:pb-14 md:pt-28">
        <div className="mx-auto mb-6 max-w-[780px] text-center md:mb-8">
          <h1 className="page-section-title uppercase text-[#f05b2a]">
            Da nhạy cảm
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
