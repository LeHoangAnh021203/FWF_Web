import { getPublishedNews } from "@/lib/news-store";

import HomePage from "./home-page";

export const revalidate = 60;

export default async function Home() {
  const initialNews = (await getPublishedNews("vi")).slice(0, 10);
  return <HomePage initialNews={initialNews} />;
}
