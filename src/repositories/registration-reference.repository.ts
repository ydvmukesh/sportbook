import { DEFAULT_LOCALE } from "@/lib/locale";
import type {
  Locale,
  RegistrationReferenceFeed,
  RegistrationSelectOption,
} from "@/types/sportbook";
import registrationCountriesEn from "@/data/en/registration-countries.json";
import registrationCurrenciesEn from "@/data/en/registration-currencies.json";

export type IRegistrationReferenceRepository = {
  getRegistrationReference(locale: Locale): Promise<RegistrationReferenceFeed>;
};

class JsonRegistrationReferenceRepository
  implements IRegistrationReferenceRepository
{
  async getRegistrationReference(
    locale: Locale,
  ): Promise<RegistrationReferenceFeed> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return {
      countries: registrationCountriesEn as RegistrationSelectOption[],
      currencies: registrationCurrenciesEn as RegistrationSelectOption[],
    };
  }
}

export const registrationReferenceRepository: IRegistrationReferenceRepository =
  new JsonRegistrationReferenceRepository();