import { DEFAULT_LOCALE } from "@/lib/locale";
import type { ExpressDayFeed, Locale } from "@/types/sportbook";
import expressDayEn from "@/data/en/express-day.json";

export type IExpressDayRepository = {
  getExpressDay(locale: Locale): Promise<ExpressDayFeed>;
};

class JsonExpressDayRepository implements IExpressDayRepository {
  async getExpressDay(locale: Locale): Promise<ExpressDayFeed> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return expressDayEn as ExpressDayFeed;
  }
}

export const expressDayRepository: IExpressDayRepository =
  new JsonExpressDayRepository();