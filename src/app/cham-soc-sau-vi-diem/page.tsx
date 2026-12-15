import type { Metadata } from "next";

import { SiteFooter, SiteHeader } from "../site-chrome";

const PAGES = [
  {
    src: "/cham-soc-sau-vi-diem/page-1.jpg",
    alt: "Chăm sóc sau liệu trình peel, vi điểm không xâm lấn: giữ da sạch dịu nhẹ, dưỡng ẩm 2 lần/ngày, chống nắng SPF 50; lưu ý không rửa mặt 5–6 tiếng đầu, không tẩy tế bào chết, tránh AHA BHA Retinol Vitamin C ít nhất 3 ngày, không trang điểm ngay sau liệu trình",
  },
  {
    src: "/cham-soc-sau-vi-diem/page-2.jpg",
    alt: "Quy trình chăm sóc da sau peel/vi điểm: tối hôm đó làm sạch và dưỡng ẩm dịu nhẹ; sáng hôm sau làm sạch, dưỡng ẩm, chống nắng SPF 50+; chế độ sinh hoạt giữ vệ sinh da, uống nhiều nước, che chắn, hạn chế đồ ngọt, bổ sung vitamin, xịt khoáng, trang điểm nhẹ",
  },
  {
    src: "/cham-soc-sau-vi-diem/page-3.jpg",
    alt: "Phản ứng da thường gặp sau peel/vi điểm: hồng hào hoặc ửng hồng nhẹ 1–2 ngày, cảm giác châm chích nhẹ khi rửa mặt hoặc dưỡng, da hơi khô hoặc căng; hiệu quả rõ sau 5–6 buổi nếu duy trì chăm sóc",
  },
] as const;

export const metadata: Metadata = {
  title: "Chăm sóc sau peel, vi điểm | Face Wash Fox",
  description:
    "Hướng dẫn chăm sóc da sau liệu trình peel, vi điểm không xâm lấn tại Face Wash Fox: bí quyết phục hồi, quy trình tối–sáng và lưu ý khi da ửng hồng, châm chích hoặc khô căng.",
  alternates: {
    canonical: "https://facewashfox.com/cham-soc-sau-vi-diem",
  },
};

export default function ChamSocSauViDiemPage() {
  return (
    <main className="cham-soc-sau-vi-diem-page min-h-screen bg-[#f7d6df]">
      <SiteHeader />
      <section className="px-4 pb-10 pt-[88px] md:px-8 md:pb-14 md:pt-28">
        <div className="mx-auto mb-6 max-w-[780px] text-center md:mb-8">
          <h1 className="page-section-title uppercase text-[#f05b2a]">
            Chăm sóc sau peel, vi điểm
          </h1>
          <p className="page-section-lead mt-2 font-medium text-[#4a3428]">
            Hành trình yêu thương làn da sau liệu trình peel, vi điểm không xâm lấn
          </p>
        </div>

        <div className="mx-auto flex w-full max-w-[320px] flex-col gap-4 md:max-w-[360px] md:gap-5 lg:max-w-[780px]">
          {PAGES.map((page) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={page.src}
              src={page.src}
              alt={page.alt}
              className="block h-auto w-full rounded-xl bg-[#f8cde0] shadow-[0_10px_28px_rgba(80,40,10,0.12)]"
            />
          ))}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
