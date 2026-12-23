import type { NextConfig } from "next";

const STATIC_ASSET_CACHE_CONTROL = "public, max-age=0, must-revalidate";
const HTML_CACHE_CONTROL = "public, max-age=0, must-revalidate";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/bang-gia-the-foxie-update-thang-08-2026",
        destination: "/chuong-trinh-uu-dai-the-foxie",
        permanent: true,
      },
      {
        source: "/black-friday-thang-12",
        destination: "/black-friday",
        permanent: false,
      },
      {
        source: "/foxie-card-promotion-program",
        destination: "/chuong-trinh-uu-dai-the-foxie",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/wp-content/uploads/Cham-soc-da-FWF.pdf",
          destination: "/cham-soc-da-fwf",
        },
        {
          source: "/wp-content/uploads/2024/09/Cham-soc-sau-MESO.pdf",
          destination: "/cham-soc-sau-meso",
        },
        {
          source: "/wp-content/uploads/2024/09/Cham-soc-da-mun.pdf",
          destination: "/cham-soc-da-mun",
        },
        {
          source: "/wp-content/uploads/2024/10/Da-hon-hop-fwf-metub.jpeg",
          destination: "/da-hon-hop",
        },
        {
          source: "/wp-content/uploads/2024/10/Da-thuong-fwf-metub.jpeg",
          destination: "/da-thuong",
        },
        {
          source: "/wp-content/uploads/2024/10/Da-nhon-fwf-metub.jpeg",
          destination: "/da-nhon",
        },
        {
          source: "/wp-content/uploads/2024/10/Da-nhay-cam-fwf-metub.jpeg",
          destination: "/da-nhay-cam",
        },
        {
          source: "/wp-content/uploads/2024/10/Da-kho-fwf-metub.jpeg",
          destination: "/da-kho",
        },
        {
          source: "/wp-content/uploads/2025/07/Cham-soc-da-sau-vi-diem-22-07.pdf",
          destination: "/cham-soc-sau-vi-diem",
        },
        {
          source: "/wp-content/uploads/Menu-Nuoc-Ngoai.pdf",
          destination: "/menu-nuoc-ngoai",
        },
      ],
    };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: HTML_CACHE_CONTROL,
          },
          {
            key: "Clear-Site-Data",
            value: '"cache"',
          },
        ],
      },
      {
        source:
          "/:path*\\.(jpg|jpeg|png|webp|avif|gif|svg|ico|mp4|webm|woff|woff2|ttf|otf|pdf)",
        headers: [
          {
            key: "Cache-Control",
            value: STATIC_ASSET_CACHE_CONTROL,
          },
        ],
      },
      {
        source: "/wp-content/uploads/Cham-soc-da-FWF.pdf",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "text/html; charset=utf-8",
          },
        ],
      },
      {
        source: "/wp-content/uploads/2024/09/Cham-soc-sau-MESO.pdf",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "text/html; charset=utf-8",
          },
        ],
      },
      {
        source: "/wp-content/uploads/2024/09/Cham-soc-da-mun.pdf",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "text/html; charset=utf-8",
          },
        ],
      },
      {
        source: "/wp-content/uploads/2024/10/Da-hon-hop-fwf-metub.jpeg",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "text/html; charset=utf-8",
          },
        ],
      },
      {
        source: "/wp-content/uploads/2024/10/Da-thuong-fwf-metub.jpeg",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "text/html; charset=utf-8",
          },
        ],
      },
      {
        source: "/wp-content/uploads/2024/10/Da-nhon-fwf-metub.jpeg",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "text/html; charset=utf-8",
          },
        ],
      },
      {
        source: "/wp-content/uploads/2024/10/Da-nhay-cam-fwf-metub.jpeg",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "text/html; charset=utf-8",
          },
        ],
      },
      {
        source: "/wp-content/uploads/2024/10/Da-kho-fwf-metub.jpeg",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "text/html; charset=utf-8",
          },
        ],
      },
      {
        source: "/wp-content/uploads/2025/07/Cham-soc-da-sau-vi-diem-22-07.pdf",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "text/html; charset=utf-8",
          },
        ],
      },
      {
        source: "/wp-content/uploads/Menu-Nuoc-Ngoai.pdf",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "text/html; charset=utf-8",
          },
        ],
      },
      {
        source: "/cua-hang",
        headers: [
          {
            key: "Permissions-Policy",
            value: 'geolocation=(self "https://cuahang.facewashfox.com")',
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "facewashfox.com",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
};

export default nextConfig;