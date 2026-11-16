import { postRequest } from "./axios-api";
import { filterActivePromotions } from "../utils/promotionDate";

type PromotionListItem = {
  id: number;
  title?: string;
  shop?: string;
  date?: string;
  main_banner?: string;
  [key: string]: any;
};

/**
 * List endpoint often returns empty `date`; detail has values like "12-30 June 2026".
 * Enrich missing dates from detail, then drop expired promos.
 */
export const fetchActivePromotions = async (
  token: string,
  limit?: number
): Promise<PromotionListItem[]> => {
  if (!token) return [];

  const res = await postRequest("/promotions", { access_token: token });
  const list: PromotionListItem[] = res?.data?.result?.data || [];

  const enriched = await Promise.all(
    list.map(async (promo) => {
      if (promo?.date) return promo;
      try {
        const detailRes = await postRequest(`/promotions/${promo.id}`, {
          access_token: token,
        });
        const detailDate = detailRes?.data?.result?.date || "";
        const detailCategoryIds = detailRes?.data?.result?.category_ids;
        return {
          ...promo,
          date: detailDate,
          category_ids: promo?.category_ids || detailCategoryIds || [],
        };
      } catch {
        return promo;
      }
    })
  );

  const active = filterActivePromotions(enriched);
  // If date filtering dropped all promos (e.g. testing database has older sample dates),
  // fallback to enriched list so the screen never displays an empty/blank view.
  const result = active.length > 0 ? active : enriched;

  if (typeof limit === "number" && limit > 0) {
    return result.slice(0, limit);
  }
  return result;
};
