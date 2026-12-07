"use client";

/* eslint-disable */

import type React from "react";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  Search,
  MapPin,
  Clock,
  Phone,
  Calendar,
  RotateCcw,
  Navigation,
  Menu,
  X,
  Route,
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { DialogHeader, DialogTitle } from "./ui/dialog";
import Sidebar from "./sidebar/Sidebar";
import { PrivacyConsent } from "./privacy-consent";
import { VnPhoneInput } from "./vn-phone-input";
import { useLanguage } from "@/i18n/language-context";
import { useBranches, type Branch } from "@/lib/use-branches";
import { branches as initialBranches } from "@/data/branches";
import {
  VN_PHONE_REQUIRED_ALERT,
  isValidVnPhone,
  normalizeVnPhone,
} from "@/lib/vn-phone";

interface MapInstance {
  map: L.Map;
  markers: Map<string, L.Marker>;
  cluster?: unknown;
  popup?: L.Popup;
}

const HANOI_CENTRE_BRANCH_ID = 3;
const HANOI_CENTRE_WEEKDAY_HOURS = "10:00 - 21:30";
const HANOI_CENTRE_WEEKEND_HOURS = "10:00 - 22:00";

const parseLocalDate = (dateString: string) => {
  const [year, month, day] = dateString.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
};

const getBranchHoursForDate = (branch: Branch, dateString?: string) => {
  if (branch.id !== HANOI_CENTRE_BRANCH_ID) return branch.hours;
  if (!dateString) return HANOI_CENTRE_WEEKDAY_HOURS;

  const parsedDate = parseLocalDate(dateString);
  if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
    return HANOI_CENTRE_WEEKDAY_HOURS;
  }

  const dayOfWeek = parsedDate.getDay();
  return dayOfWeek === 0 || dayOfWeek === 6
    ? HANOI_CENTRE_WEEKEND_HOURS
    : HANOI_CENTRE_WEEKDAY_HOURS;
};

const getBranchHoursLabel = (branch: Branch) => {
  if (branch.id !== HANOI_CENTRE_BRANCH_ID) return branch.hours;
  return `Thứ 2 - Thứ 6: ${HANOI_CENTRE_WEEKDAY_HOURS}; Thứ 7 - CN: ${HANOI_CENTRE_WEEKEND_HOURS}`;
};

const cities = [
  "Tất cả",
  "Hà Nội",
  "Hồ Chí Minh",
  "Đà Nẵng",
  "Vũng Tàu",
  "Nha Trang",
  "Hải Phòng"
];
const branchTypes = ["Tất cả", "Chính", "Phụ"];
const serviceTypes = ["Tư vấn", "Rửa mặt", "Mỹ phẩm"];

export default function BranchMap() {
  const { branches } = useBranches();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<MapInstance | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("Tất cả");
  const [selectedBranchType, setSelectedBranchType] = useState("Tất cả");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [filteredBranches, setFilteredBranches] = useState<Branch[]>(initialBranches);
  const [showFilters] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [showBranchDetails, setShowBranchDetails] = useState(false);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [hasRequestedLocation, setHasRequestedLocation] = useState(false);
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  // Generate branch slug from name for URL hash
  const generateBranchSlug = (branchName: string) => {
    return branchName
      .toLowerCase()
      .replace(/đ/g, "d") // Replace đ with d
      .replace(/Đ/g, "d") // Replace Đ with d
      .normalize("NFD") // Normalize Vietnamese characters
      .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
      .replace(/[^a-z0-9\s-]/g, "") // Remove special characters
      .replace(/\s+/g, "-") // Replace spaces with hyphens
      .replace(/-+/g, "-") // Replace multiple hyphens with single
      .trim();
  };

  // Handle URL hash to auto-open booking for specific branch
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash) {
        const branch = branches.find(
          (b) => generateBranchSlug(b.name) === hash
        );
        if (branch) {
          setSelectedBranch(branch);
          setShowBookingForm(true);
        }
      }
    };

    // Check hash on mount
    handleHashChange();

    // Listen for hash changes
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const initializeMap = useCallback(async () => {
    if (!mapRef.current || mapInstanceRef.current) return;

    try {
      const L = await import("leaflet");
      const vietmapApiKey = process.env.NEXT_PUBLIC_VIETMAP_API_KEY;

      // Check if container is already initialized
      if (
        (mapRef.current as HTMLElement & { _leaflet_id?: number })._leaflet_id
      ) {
        console.log("[v0] Map container already initialized, skipping");
        return;
      }

      // Double check that we don't have an existing map instance
      if (mapInstanceRef.current) {
        console.log("[v0] Map instance already exists, skipping");
        return;
      }

      if (!document.querySelector('link[href*="leaflet"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href =
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css";
        document.head.appendChild(link);
      }

      delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)
        ._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "/logo.png",
        iconUrl: "/logo.png",
        shadowUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      });

      const map = L.map(mapRef.current, {
        zoomAnimation: true,
        fadeAnimation: true,
        center: [21.0285, 105.8542], // Hà Nội center
        zoom: 11,
        maxZoom: 19,
        attributionControl: false,
      });

      // Move zoom controls to top-right to avoid sidebar overlap
      map.zoomControl.setPosition("topright");

      const addBaseLayer = () => {
        try {
          if (vietmapApiKey) {
            // VietMap raster tile layer (uses your VietMap API key)
            // Docs: https://maps.vietmap.vn/docs/map-api/tilemap/
            L.tileLayer(
              // Raster Default style
              `https://maps.vietmap.vn/maps/tiles/tm/{z}/{x}/{y}@2x.png?apikey=${vietmapApiKey}`,
              {
                attribution:
                  'Map data © <a href="https://vietmap.vn">VietMap</a>',
                maxZoom: 20,
              }
            ).addTo(map);
            console.log("[v0] Using VietMap raster tiles as base layer");
          } else {
            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
              attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
              maxZoom: 19,
            }).addTo(map);
          }
        } catch {
          console.log("[v0] Primary tile layer failed, using fallback");
          L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19,
          }).addTo(map);
        }
      };

      addBaseLayer();

      const popup = L.popup({
        closeButton: true,
        autoClose: false,
        closeOnEscapeKey: true,
      });

      map.on("movestart", () => setUserInteracted(true));
      map.on("zoomstart", () => setUserInteracted(true));

      mapInstanceRef.current = {
        map,
        markers: new Map(),
        popup,
      };

      setIsMapLoaded(true);
      setMapError(null);
      console.log("[v0] Map initialized successfully");

      const scheduleMapResize = (delay: number) => {
        setTimeout(() => {
          const currentMap = mapInstanceRef.current?.map;
          if (!currentMap) return;
          try {
            currentMap.invalidateSize();
          } catch (error) {
            console.warn("[v0] Failed to invalidate map size:", error);
          }
        }, delay);
      };

      // Trigger resize to ensure map fills container
      scheduleMapResize(100);
      // Additional resize trigger after a longer delay
      scheduleMapResize(500);
    } catch (error) {
      console.error("[v0] Failed to initialize map:", error);
      setMapError("Không thể tải bản đồ. Vui lòng thử lại.");
    }
  }, []);

  // Create custom fox icon function
  const createFoxIcon = useCallback((L: typeof import("leaflet")) => {
    return L.divIcon({
      html: `
        <div style="
          width: 40px;
          height: 40px;
          border-radius: 50%;
          box-shadow: 0 4px 8px rgba(0,0,0,0.2);
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <img src="/logo.png" alt="Face Wash Fox" style="width: 34px; height: 34px; object-fit: contain;" />
        </div>
      `,
      className: "fox-marker",
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });
  }, []);

  const updateMarkers = useCallback(
    async (branches: Branch[]) => {
      if (!mapInstanceRef.current || !isMapLoaded) return;

      const { map, markers, popup } = mapInstanceRef.current;
      const L = await import("leaflet");

      const currentIds = new Set(branches.map((b) => b.id.toString()));
      for (const [id, marker] of markers.entries()) {
        if (!currentIds.has(id)) {
          map.removeLayer(marker);
          markers.delete(id);
        }
      }

      branches.forEach((branch) => {
        const id = branch.id.toString();
        let marker = markers.get(id);

        if (!marker) {
          marker = L.marker([branch.lat, branch.lng], {
            icon: createFoxIcon(L),
          });

          marker.on("click", () => {
            const content = `
            <div style="min-width: 250px;">
              <h3 style="margin: 0 0 8px 0; font-weight: 600; color: #1f2937;">${branch.name
              }</h3>
              <div style="margin-bottom: 6px; color: #6b7280; font-size: 14px;">
                <strong>📍</strong> ${branch.address}
              </div>
              <div style="margin-bottom: 6px; color: #6b7280; font-size: 14px;">
                <strong>📞</strong> ${branch.phone}
              </div>
              <div style="margin-bottom: 6px; color: #6b7280; font-size: 14px;">
                <strong>🕒</strong> ${getBranchHoursLabel(branch)}
              </div>
            
              <div style="margin-bottom: 12px;">
                ${branch.services
                .map(
                  (service) =>
                    `<span style="background: #f3f4f6; color: #374151; padding: 2px 6px; border-radius: 8px; font-size: 11px; margin-right: 4px; margin-bottom: 4px; display: inline-block;">${service}</span>`
                )
                .join("")}
              </div>
              <div style="display: flex; gap: 8px; margin-top: 8px;">
                <button onclick="window.openBooking(${branch.id})" style="
                  flex: 1;
                  background: #f97316; 
                  color: white; 
                  border: none; 
                  padding: 8px 12px; 
                  border-radius: 6px; 
                  cursor: pointer;
                  font-size: 12px;
                  font-weight: 500;
                ">
                  📅 Đặt lịch
                </button>
                <button onclick="window.openDirections(${branch.id})" style="
                  flex: 1;
                  background: #3b82f6; 
                  color: white; 
                  border: none; 
                  padding: 8px 12px; 
                  border-radius: 6px; 
                  cursor: pointer;
                  font-size: 12px;
                  font-weight: 500;
                ">
                  🗺️ Chỉ đường
                </button>
              </div>
            </div>
          `;
            popup
              ?.setLatLng([branch.lat, branch.lng])
              .setContent(content)
              .openOn(map);
          });

          markers.set(id, marker);
        }

        marker.addTo(map);
      });

      console.log("[v0] Updated markers:", branches.length);
    },
    [isMapLoaded, createFoxIcon]
  );

  const fitBoundsToMarkers = useCallback(
    async (branches: Branch[], force = false) => {
      if (!mapInstanceRef.current || !isMapLoaded || branches.length === 0)
        return;
      if (userInteracted && !force) return;

      const { map } = mapInstanceRef.current;
      const L = await import("leaflet");

      const group = L.featureGroup(
        branches.map((branch) =>
          L.marker([branch.lat, branch.lng], {
            icon: createFoxIcon(L),
          })
        )
      );

      map.fitBounds(group.getBounds(), {
        padding: [50, 50],
        maxZoom: 15,
      });

      console.log("[v0] Fitted bounds to", branches.length, "branches");
    },
    [isMapLoaded, userInteracted, createFoxIcon]
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      let filtered = branches;

      if (searchTerm) {
        filtered = filtered.filter(
          (branch) =>
            branch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            branch.address.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      if (selectedCity !== "Tất cả") {
        filtered = filtered.filter((branch) => branch.city === selectedCity);
      }

      if (selectedServices.length > 0) {
        filtered = filtered.filter((branch) =>
          selectedServices.some((service) => branch.services.includes(service))
        );
      }

      setFilteredBranches(filtered);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, selectedCity, selectedBranchType, selectedServices, branches]);

  // Khi map đã load xong, hiển thị tất cả chi nhánh hiện tại
  useEffect(() => {
    if (!isMapLoaded) return;
    updateMarkers(filteredBranches);
    fitBoundsToMarkers(filteredBranches, true);
  }, [isMapLoaded, filteredBranches, updateMarkers, fitBoundsToMarkers]);

  // Trigger map resize when sidebar visibility changes
  useEffect(() => {
    if (mapInstanceRef.current) {
      setTimeout(() => {
        mapInstanceRef.current?.map.invalidateSize();
      }, 300); // Wait for sidebar transition to complete
    }
  }, [showSidebar]);

  useEffect(() => {
    const currentMapRef = mapRef.current;
    initializeMap();
    (
      window as unknown as {
        openBooking: (branchId: number) => void;
        openDirections: (branchId: number) => void;
      }
    ).openBooking = (branchId: number) => {
      const branch = branches.find((b) => b.id === branchId);
      if (branch) {
        setSelectedBranch(branch);
        setShowBookingForm(true);
        // Set URL hash for shareable link
        window.location.hash = generateBranchSlug(branch.name);
      }
    };

    (
      window as unknown as {
        openBooking: (branchId: number) => void;
        openDirections: (branchId: number) => void;
      }
    ).openDirections = (branchId: number) => {
      const branch = branches.find((b) => b.id === branchId);
      if (branch) {
        openDirections(branch);
      }
    };

    // Check if mobile on mount and resize
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setShowSidebar(true);
      }
    };

    checkMobile();

    // Add resize listener
    const handleResize = () => {
      const wasMobile = isMobile;
      const isNowMobile = window.innerWidth < 768;

      setIsMobile(isNowMobile);

      // If switching from mobile to desktop, show sidebar
      if (wasMobile && !isNowMobile) {
        setShowSidebar(true);
      }
      // If switching from desktop to mobile, hide sidebar
      else if (!wasMobile && isNowMobile) {
        setShowSidebar(false);
      }

      if (mapInstanceRef.current) {
        mapInstanceRef.current.map.invalidateSize();
      }
    };

    window.addEventListener("resize", handleResize);

    // Yêu cầu quyền vị trí ngay khi vào trang (một lần)
    if (!hasRequestedLocation) {
      setHasRequestedLocation(true);
      // Thử lấy vị trí sau khi map đã khởi tạo một chút để đảm bảo đã sẵn sàng
      setTimeout(() => {
        getMyLocation();
      }, 600);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      if (routeLayerRef.current) {
        routeLayerRef.current.remove();
        routeLayerRef.current = null;
      }
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.map.remove();
          // Clear the leaflet_id to allow re-initialization
          if (currentMapRef) {
            delete (currentMapRef as HTMLElement & { _leaflet_id?: number })
              ._leaflet_id;
          }
        } catch (error) {
          console.log("[v0] Error removing map:", error);
        } finally {
          mapInstanceRef.current = null;
        }
      }
    };
  }, [initializeMap, hasRequestedLocation]);

  const handleServiceToggle = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service)
        ? prev.filter((s) => s !== service)
        : [...prev, service]
    );
  };

  const resetView = () => {
    setUserInteracted(false);
    fitBoundsToMarkers(filteredBranches, true);
  };

  // Tránh yêu cầu định vị nhiều lần khi remount

  const openDirections = (branch: Branch) => {
    setShowSidebar(true);
    window.dispatchEvent(
      new CustomEvent("fwf:open-directions", {
        detail: { branchId: branch.id },
      })
    );
  };

  const getMyLocation = () => {
    const buildPermissionHelp = () => {
      const ua = (
        typeof navigator !== "undefined" ? navigator.userAgent : ""
      ).toLowerCase();
      const isIOS = /iphone|ipad|ipod/.test(ua);
      const isAndroid = /android/.test(ua);
      const isSafariIOS =
        isIOS && /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);
      const isChromeAndroid = isAndroid && /chrome/.test(ua);

      if (isSafariIOS) {
        return "Bạn đang tắt quyền vị trí cho trang này.\n\nHướng dẫn iPhone (Safari):\n1) Mở Cài đặt > Safari > Vị trí (Location)\n2) Chọn Hỏi (Ask) hoặc Luôn cho phép (Allow)\n3) Quay lại trình duyệt và thử lại.";
      }
      if (isChromeAndroid) {
        return "Bạn đang tắt quyền vị trí cho trang này.\n\nHướng dẫn Android (Chrome):\n1) Mở Chrome > Settings > Site settings > Location\n2) Bật Location và Cho phép domain này\n3) Tải lại trang và thử lại.";
      }
      return "Bạn đang tắt quyền vị trí cho trang này.\nVui lòng bật quyền Vị trí cho trình duyệt rồi thử lại.";
    };

    if (!window.isSecureContext) {
      alert(
        "Trình duyệt yêu cầu HTTPS để dùng định vị. Vui lòng truy cập qua https://"
      );
      return;
    }

    if (!navigator.geolocation) {
      alert("Trình duyệt không hỗ trợ định vị");
      return;
    }

    try {
      const permission = (navigator as any).permissions?.query
        ? (navigator as any).permissions.query({ name: "geolocation" })
        : null;
      if (
        permission &&
        typeof (permission as Promise<any>).then === "function"
      ) {
        (permission as Promise<any>)
          .then((status: { state?: string }) => {
            if (status?.state === "denied") {
              alert(buildPermissionHelp());
            }
          })
          .catch(() => { });
      }
    } catch { }

    setIsLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          setUserLocation({ lat: latitude, lng: longitude });

          if (mapInstanceRef.current) {
            const { map } = mapInstanceRef.current;
            const L = await import("leaflet");

            map.setView([latitude, longitude], 15);

            L.marker([latitude, longitude], {
              icon: L.divIcon({
                html: `
                  <div style="
                    width: 20px; 
                    height: 20px; 
                    background: #3b82f6; 
                    border: 3px solid white; 
                    border-radius: 50%; 
                    box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                  "></div>
                `,
                className: "user-location-marker",
                iconSize: [20, 20],
                iconAnchor: [10, 10],
              }),
            }).addTo(map);

            L.circle([latitude, longitude], {
              radius: position.coords.accuracy,
              fillColor: "#3b82f6",
              fillOpacity: 0.1,
              color: "#3b82f6",
              weight: 1,
            }).addTo(map);
          }
        } catch (error) {
          console.error("[v0] Error setting location:", error);
          alert("Có lỗi xảy ra khi hiển thị vị trí");
        } finally {
          setIsLoadingLocation(false);
        }
      },
      (error) => {
        console.error("[v0] Geolocation error:", error);
        setUserLocation(null);
        let message = "Không thể lấy vị trí của bạn";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = buildPermissionHelp();
            break;
          case error.POSITION_UNAVAILABLE:
            message = "Thông tin vị trí không khả dụng";
            break;
          case error.TIMEOUT:
            message = "Yêu cầu vị trí hết thời gian chờ";
            break;
        }
        alert(message);
        setIsLoadingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  const groupedBranches = filteredBranches.reduce((acc, branch) => {
    if (!acc[branch.city]) {
      acc[branch.city] = [];
    }
    acc[branch.city].push(branch);
    return acc;
  }, {} as Record<string, Branch[]>);

  const handleBranchClick = async (branch: Branch) => {
    if (!mapInstanceRef.current) return;

    const { map, popup } = mapInstanceRef.current;

    map.setView([branch.lat, branch.lng], 16);

    const content = `
      <div style="min-width: 200px; max-width: 280px;">
        <h3 style="margin: 0 0 8px 0; font-weight: 600; color: #1f2937; font-size: 14px;">${branch.name
      }</h3>
        <div style="margin-bottom: 6px; color: #6b7280; font-size: 12px;">
          <strong>📍</strong> ${branch.address}
        </div>
        <div style="margin-bottom: 6px; color: #6b7280; font-size: 12px;">
          <strong>📞</strong> ${branch.phone}
        </div>
        <div style="margin-bottom: 6px; color: #6b7280; font-size: 12px;">
          <strong>🕒</strong> ${getBranchHoursLabel(branch)}
        </div>
       
        <div style="margin-bottom: 12px;">
          ${branch.services
        .map(
          (service) =>
            `<span style="background: #f3f4f6; color: #374151; padding: 2px 6px; border-radius: 8px; font-size: 10px; margin-right: 4px; margin-bottom: 4px; display: inline-block;">${service}</span>`
        )
        .join("")}
        </div>
        <div style="display: flex; gap: 8px; margin-top: 8px;">
          <button onclick="window.openBooking(${branch.id})" style="
            flex: 1;
            background: #f97316; 
            color: white; 
            border: none; 
            padding: 8px 12px; 
            border-radius: 6px; 
            cursor: pointer;
            font-size: 11px;
            font-weight: 500;
          ">
            📅 Đặt lịch
          </button>
          <button onclick="window.openDirections(${branch.id})" style="
            flex: 1;
            background: #3b82f6; 
            color: white; 
            border: none; 
            padding: 8px 12px; 
            border-radius: 6px; 
            cursor: pointer;
            font-size: 11px;
            font-weight: 500;
          ">
            🗺️ Chỉ đường
          </button>
        </div>
      </div>
    `;
    popup?.setLatLng([branch.lat, branch.lng]).setContent(content).openOn(map);
  };

  const previewRouteOnMap = useCallback(
    async (
      origin: { lat: number; lng: number; label?: string },
      destination: { lat: number; lng: number; label?: string },
      routeCoordinates?: [number, number][]
    ) => {
      if (!mapInstanceRef.current) return;
      try {
        const { map } = mapInstanceRef.current;
        const L = await import("leaflet");

        if (routeLayerRef.current) {
          routeLayerRef.current.remove();
          routeLayerRef.current = null;
        }

        const layerGroup = L.layerGroup().addTo(map);
        routeLayerRef.current = layerGroup;

        L.circleMarker([origin.lat, origin.lng], {
          radius: 7,
          color: "#0ea5e9",
          fillColor: "#38bdf8",
          fillOpacity: 0.9,
          weight: 3,
        })
          .bindTooltip(origin.label ?? "Điểm bắt đầu", {
            direction: "top",
            offset: [0, -8],
            opacity: 0.9,
          })
          .addTo(layerGroup);

        L.circleMarker([destination.lat, destination.lng], {
          radius: 8,
          color: "#ef4444",
          fillColor: "#f97316",
          fillOpacity: 0.95,
          weight: 3,
        })
          .bindTooltip(destination.label ?? "Điểm đến", {
            direction: "top",
            offset: [0, -8],
            opacity: 0.9,
          })
          .addTo(layerGroup);

        const routePoints: L.LatLngTuple[] =
          routeCoordinates && routeCoordinates.length > 1
            ? routeCoordinates.map(
              (point) => [point[0], point[1]] as L.LatLngTuple
            )
            : [
              [origin.lat, origin.lng] as L.LatLngTuple,
              [destination.lat, destination.lng] as L.LatLngTuple,
            ];

        const polyline = L.polyline(routePoints, {
          color: "#f97316",
          weight: 4,
          opacity: 0.95,
          dashArray:
            routeCoordinates && routeCoordinates.length > 1 ? undefined : "8 8",
        }).addTo(layerGroup);

        map.fitBounds(polyline.getBounds(), {
          padding: [60, 60],
        });
      } catch (error) {
        console.error("[v0] previewRouteOnMap error:", error);
      }
    },
    []
  );

  return (
    <div className="relative h-full w-full bg-gray-900 flex !p-0 !m-0 overflow-hidden">
      <Sidebar
        showSidebar={showSidebar}
        isMobile={isMobile}
        searchTerm={searchTerm}
        selectedCity={selectedCity}
        cities={cities}
        allBranches={branches}
        groupedBranches={groupedBranches}
        userLocation={userLocation}
        requestUserLocation={getMyLocation}
        isLoadingLocation={isLoadingLocation}
        onPreviewRoute={previewRouteOnMap}
        setSearchTerm={setSearchTerm}
        setSelectedCity={setSelectedCity}
        setShowSidebar={setShowSidebar}
        setSelectedBranch={setSelectedBranch}
        setShowBookingForm={setShowBookingForm}
        handleBranchClick={handleBranchClick}
        generateBranchSlug={generateBranchSlug}
      />

      <div className="flex-1 relative min-w-0 overflow-hidden branch-map-stage">
        {!showSidebar && (
          <button
            type="button"
            onClick={() => setShowSidebar(true)}
            className="branch-map-open-list"
            title="Mở danh sách cửa hàng"
            aria-label="Mở danh sách cửa hàng"
          >
            <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Danh sách cửa hàng</span>
          </button>
        )}

        <div
          className={`absolute top-2 md:top-4 ${showSidebar
            ? isMobile
              ? "left-2"
              : "left-2 md:left-4"
            : isMobile
              ? "left-2"
              : "left-10 md:left-16"
            } right-2 md:right-4 z-[1000] flex gap-2`}
        ></div>

        {showFilters && (
          <Card
            className={`absolute top-16 ${showSidebar ? "left-4" : "left-16"
              } right-4 z-[1000] max-w-md shadow-lg`}
          >
            <CardHeader>
              <CardTitle className="text-lg">Bộ lọc</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Loại chi nhánh
                </label>
                <select
                  value={selectedBranchType}
                  onChange={(e) => setSelectedBranchType(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {branchTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Dịch vụ
                </label>
                <div className="space-y-2">
                  {serviceTypes.map((service) => (
                    <div key={service} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={service}
                        checked={selectedServices.includes(service)}
                        onChange={() => handleServiceToggle(service)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor={service} className="text-sm">
                        {service}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedBranchType("Tất cả");
                  setSelectedServices([]);
                }}
                className="w-full"
              >
                Xóa bộ lọc
              </Button>
            </CardContent>
          </Card>
        )}

        <div
          ref={mapRef}
          className="absolute inset-0 w-full h-full z-0"
          style={{
            width: "100%",
            height: "100%",
            minHeight: "100%",
          }}
        />

        <div className="branch-map-count">
          <div className="flex items-center gap-2">
            <span className="branch-map-count-dot" aria-hidden="true" />
            <span className="branch-map-count-text">
              <span className="branch-map-count-text--short">
                {filteredBranches.length}/{branches.length} chi nhánh
              </span>
              <span className="branch-map-count-text--full">
                Hiển thị {filteredBranches.length} / {branches.length} chi nhánh
              </span>
            </span>
          </div>
          {selectedCity !== "Tất cả" && (
            <div className="branch-map-count-meta">📍 {selectedCity}</div>
          )}
          {searchTerm && (
            <div className="branch-map-count-meta">
              🔍 &ldquo;{searchTerm}&rdquo;
            </div>
          )}
        </div>

        <div className="branch-map-tools">
          <Button
            variant="outline"
            size="icon"
            onClick={getMyLocation}
            disabled={isLoadingLocation}
            className="branch-map-tool-btn"
            title={isLoadingLocation ? "Đang tải vị trí..." : "Vị trí của tôi"}
          >
            {isLoadingLocation ? (
              <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-orange-600"></div>
            ) : (
              <Navigation className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={resetView}
            className="branch-map-tool-btn"
            title="Reset view"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>

        {!isMapLoaded && !mapError && (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center z-[1001]">
            <div className="text-center">
              <div className="relative">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500/30 border-t-orange-500 mx-auto mb-4"></div>
                <div className="absolute inset-0 animate-ping rounded-full h-12 w-12 border-2 border-orange-500/20"></div>
              </div>
              <div className="text-lg font-semibold text-white mb-2">
                Đang tải bản đồ...
              </div>
              <div className="text-sm text-gray-300">
                Vui lòng chờ trong giây lát
              </div>
            </div>
          </div>
        )}

        {mapError && (
          <div className="absolute inset-0 bg-gradient-to-br from-red-900 via-red-800 to-red-900 flex items-center justify-center z-[1001]">
            <div className="text-center">
              <div className="relative">
                <div className="text-red-400 text-6xl mb-4">⚠️</div>
                <div className="absolute inset-0 animate-pulse text-red-300 text-6xl">
                  ⚠️
                </div>
              </div>
              <div className="text-xl font-bold text-white mb-2">
                Lỗi tải bản đồ
              </div>
              <div className="text-sm text-red-200 mb-6 max-w-md">
                {mapError}
              </div>
              <Button
                onClick={() => {
                  setMapError(null);
                  setIsMapLoaded(false);
                  mapInstanceRef.current = null;
                  initializeMap();
                }}
                className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
              >
                🔄 Thử lại
              </Button>
            </div>
          </div>
        )}
      </div>

      {showBranchDetails && selectedBranch && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center"
          onClick={() => setShowBranchDetails(false)}
        >
          <div className="fixed inset-0 bg-black/80" />
          <div
            className="fixed left-[50%] top-[50%] z-[9999] grid w-full max-w-md translate-x-[-50%] translate-y-[-50%] gap-4 border bg-white p-6 shadow-lg duration-200 sm:rounded-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <DialogHeader>
              <DialogTitle>{selectedBranch.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <span>{selectedBranch.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedBranch.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{getBranchHoursLabel(selectedBranch)}</span>
                </div>
                <div className="flex items-center gap-2"></div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {selectedBranch.services.map((service) => (
                    <Badge key={service} variant="outline" className="text-xs">
                      {service}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  onClick={() => {
                    setShowBranchDetails(false);
                    setShowBookingForm(true);
                    // Set URL hash for shareable link
                    if (selectedBranch) {
                      window.location.hash = generateBranchSlug(
                        selectedBranch.name
                      );
                    }
                  }}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Đặt lịch hẹn
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 bg-blue-50 hover:bg-blue-100 border-blue-200"
                  onClick={() => {
                    if (selectedBranch) {
                      openDirections(selectedBranch);
                      setShowBranchDetails(false);
                    }
                  }}
                >
                  <Route className="h-4 w-4 mr-2" />
                  Chỉ đường
                </Button>
              </div>
            </div>
            <button
              onClick={() => setShowBranchDetails(false)}
              className="absolute right-4 top-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-offset-2"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
          </div>
        </div>
      )}

      {/* Booking Form Dialog */}
      {selectedBranch && showBookingForm && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          onClick={() => {
            setShowBookingForm(false);
            window.location.hash = "";
          }}
        >
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]" />
          <div
            className="relative z-[9999] w-full max-w-3xl overflow-hidden rounded-3xl border border-white/70 bg-white shadow-[0_24px_60px_-20px_rgba(234,88,12,0.45)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-orange-500 to-red-500 px-4 py-3 text-white">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                    <img
                      src="/logo.png"
                      alt=""
                      className="h-7 w-7 object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <DialogTitle className="text-base text-white">
                      Đặt lịch hẹn
                    </DialogTitle>
                    <p className="mt-0.5 flex items-start gap-1 text-xs leading-4 text-orange-50">
                      <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                      <span>{selectedBranch.name}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowBookingForm(false);
                    window.location.hash = "";
                  }}
                  className="rounded-full bg-white/15 p-1.5 text-white transition hover:bg-white/25"
                  aria-label="Đóng"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="max-h-[min(78vh,720px)] overflow-y-auto bg-gradient-to-b from-orange-50/80 to-white px-4 py-3">
              <BookingForm
                branch={selectedBranch}
                onClose={() => {
                  setShowBookingForm(false);
                  window.location.hash = "";
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function BookingForm({
  branch,
  onClose,
}: {
  branch: Branch;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const generateTimeSlots = (hours: string) => {
    try {
      const match = hours.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
      if (!match) {
        return [
          "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30",
          "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00",
          "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30",
          "20:00", "20:30", "21:00", "21:30",
        ];
      }

      const startHour = parseInt(match[1]);
      const startMin = parseInt(match[2]);
      const endHour = parseInt(match[3]);
      const endMin = parseInt(match[4]);
      const slots: string[] = [];
      let currentHour = startHour;
      let currentMin = startMin;

      while (
        currentHour < endHour ||
        (currentHour === endHour && currentMin <= endMin)
      ) {
        slots.push(
          `${currentHour.toString().padStart(2, "0")}:${currentMin
            .toString()
            .padStart(2, "0")}`,
        );
        currentMin += 30;
        if (currentMin >= 60) {
          currentMin = 0;
          currentHour++;
        }
      }

      return slots.length > 0
        ? slots
        : [
            "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30",
            "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00",
            "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30",
            "20:00", "20:30", "21:00", "21:30",
          ];
    } catch (error) {
      console.error("Error parsing branch hours:", error);
      return [
        "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30",
        "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00",
        "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30",
        "20:00", "20:30", "21:00", "21:30",
      ];
    }
  };

  const bookingHours = selectedDate
    ? getBranchHoursForDate(branch, selectedDate)
    : branch.id === HANOI_CENTRE_BRANCH_ID
      ? HANOI_CENTRE_WEEKDAY_HOURS
      : branch.hours;
  const timeSlots = generateTimeSlots(bookingHours);

  useEffect(() => {
    if (selectedTime && !timeSlots.includes(selectedTime)) {
      setSelectedTime("");
    }
  }, [selectedTime, timeSlots]);

  const numberCustomer = ["1", "2", "3", "4", "5"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isValidVnPhone(customerPhone)) {
      alert(VN_PHONE_REQUIRED_ALERT);
      return;
    }

    if (!privacyConsent) {
      alert(t("consent.required"));
      return;
    }

    const normalizedPhone = normalizeVnPhone(customerPhone);
    setIsSubmitting(true);

    try {
      const emailResponse = await fetch("/api/booking/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerName,
          customerEmail: customerEmail || undefined,
          customerPhone: normalizedPhone,
          service: "Dịch vụ chăm sóc da",
          branchName: branch.name,
          branchAddress: branch.address || "Chưa cung cấp",
          bookingDate: selectedDate,
          bookingTime: selectedTime,
          bookingCustomer: selectedCustomer,
          customerNote: customerNote.trim() || undefined,
          targetTab: "map",
        }),
      });

      const emailResult = await emailResponse.json();

      if (emailResult.success) {
        alert(
          "✅ Đặt lịch đã được ghi nhận, quý khách vui lòng chờ xác nhận qua cuộc gọi của Face Wash Fox.\n\nLiên hệ ngay với chúng tôi để được giải đáp hoặc đặt lịch qua Hotline 08898 66666",
        );
      } else {
        alert(
          `❌ Đặt lịch thất bại!\n\n⚠️ Không thể gửi email xác nhận: ${emailResult.error}\n\nLiên hệ ngay với chúng tôi để được giải đáp hoặc đặt lịch qua Hotline 08898 66666`,
        );
      }
    } catch (error) {
      console.error("❌ Booking error:", error);
      alert(
        `❌ Đặt lịch thất bại!\n\n⚠️ Lỗi gửi email: ${
          error instanceof Error ? error.message : "Unknown error"
        }\n\nLiên hệ ngay với chúng tôi để được giải đáp hoặc đặt lịch qua Hotline 08898 66666`,
      );
    }

    setIsSubmitting(false);
    setSelectedDate("");
    setSelectedTime("");
    setSelectedCustomer("");
    setCustomerName("");
    setCustomerPhone("");
    setCustomerEmail("");
    setCustomerNote("");
    setPrivacyConsent(false);
    onClose();
  };

  const fieldClass =
    "h-10 rounded-xl border-orange-100 bg-white px-3 text-sm text-slate-800 shadow-sm shadow-orange-100/70 placeholder:text-slate-400 focus-visible:border-orange-300 focus-visible:ring-orange-400 focus-visible:ring-offset-0";
  const selectClass =
    "h-10 w-full rounded-xl border border-orange-100 bg-white px-3 text-sm text-slate-800 shadow-sm shadow-orange-100/70 outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-400/80";
  const labelClass = "mb-1 block text-xs font-medium text-slate-600";

  return (
    <form onSubmit={handleSubmit} className="space-y-2.5">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Họ và tên</label>
          <Input
            value={customerName}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setCustomerName(e.target.value)
            }
            placeholder="Nhập họ và tên"
            required
            className={fieldClass}
          />
        </div>
        <div>
          <label className={labelClass}>
            Email{" "}
            <span className="font-normal text-slate-400">(tùy chọn)</span>
          </label>
          <Input
            type="email"
            value={customerEmail}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setCustomerEmail(e.target.value)
            }
            placeholder="Email nhận xác nhận"
            className={fieldClass}
          />
        </div>
      </div>

      <VnPhoneInput
        value={customerPhone}
        onChange={setCustomerPhone}
        required
      />

      <div className="space-y-2 rounded-2xl border border-orange-100 bg-white p-2.5 shadow-sm shadow-orange-100/60">
        <p className="text-[11px] leading-4 text-slate-500">
          Giờ hoạt động:{" "}
          {selectedDate ? bookingHours : getBranchHoursLabel(branch)}
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Ngày hẹn</label>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSelectedDate(e.target.value)
              }
              min={new Date().toISOString().split("T")[0]}
              required
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass}>Giờ hẹn</label>
            <select
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              className={selectClass}
              required
            >
              <option value="">Chọn giờ</option>
              {timeSlots.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={labelClass}>Số khách</label>
            <select
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
              className={selectClass}
              required
            >
              <option value="">Chọn số lượng</option>
              {numberCustomer.map((customer) => (
                <option key={customer} value={customer}>
                  {customer}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className={labelClass}>
          Ghi chú{" "}
          <span className="font-normal text-slate-400">(tùy chọn)</span>
        </label>
        <input
          value={customerNote}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setCustomerNote(e.target.value)
          }
          placeholder="Ghi chú cho lịch hẹn"
          className={selectClass}
        />
      </div>

      <PrivacyConsent
        id={`map-booking-privacy-${branch.id}`}
        checked={privacyConsent}
        onChange={setPrivacyConsent}
        className="text-xs text-slate-700 md:text-sm"
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className="h-10 w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-sm font-semibold text-white shadow-md shadow-orange-200/80 transition hover:from-orange-600 hover:to-red-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Đang xử lý..." : "Xác nhận đặt lịch"}
      </button>
    </form>
  );
}
