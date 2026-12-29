import { homeData } from "@/src/data/homeData";
import { HomePageData } from "@/src/types/home";

export async function getHomePageData(): Promise<HomePageData> {
  return homeData as HomePageData;
}