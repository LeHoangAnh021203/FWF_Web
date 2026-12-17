import type { Metadata } from "next";

import { SiteFooter, SiteHeader } from "../site-chrome";

const PAGES = [
  {
    src: "/da-kho/page-1.jpg",
    alt: "Da khô: quy trình sáng gồm sữa rửa mặt dạng cream/bọt, toner cấp ẩm, dưỡng ẩm, chống nắng; quy trình tối gồm tẩy trang, sữa rửa mặt cream/bọt, tẩy tế bào chết vật lý hoặc hóa học AHA, toner cấp ẩm, serum Hyaluronic acid Alloferon Glycerin, kem dưỡng Vitamin E Ceramide Aloe Vera. Gợi ý dịch vụ Phục hồi PDRN, Vi điểm Hyal Power và Vi điểm Concentrate. Bổ sung uống đủ nước, xịt khoáng, cân nhắc Retinol nếu có nếp nhăn. Lưu ý mỗi làn da là một câu chuyện riêng.",
  },
] as const;

export const metadata: Metadata = {
  title: "Da khô | Face Wash Fox",
  description:
    "Hướng dẫn chăm sóc da khô tại Face Wash Fox: quy trình sáng và tối, gợi ý liệu trình Phục hồi PDRN, Vi điểm Hyal Power cùng Vi điểm Concentrate.",
  alternates: {
    canonical: "https://facewashfox.com/da-kho",
  },
};

export default function DaKhoPage() {
  return (
    <main className="da-kho-page min-h-screen bg-[#f3f8ee]">
      <SiteHeader />
      <section className="px-4 pb-10 pt-[88px] md:px-8 md:pb-14 md:pt-28">
        <div className="mx-auto mb-6 max-w-[780px] text-center md:mb-8">
          <h1 className="page-section-title uppercase text-[#f05b2a]">
            Da khô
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
              className="block h-auto w-full rounded-xl bg-white shadow-[0_10px_28px_rgba(40,80,40,0.12)]"
            />
          ))}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
