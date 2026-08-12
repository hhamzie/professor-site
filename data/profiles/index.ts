import { amandaWatson } from "./amanda-watson";
import { bentonHCalhoun } from "./benton-h-calhoun";
import { chrisPaolucci } from "./chris-paolucci";
import { christopherGoyne } from "./christopher-goyne";
import { ferdinandoFioretto } from "./ferdinando-fioretto";
import { jonathanLGoodall } from "./jonathan-l-goodall";
import { madhurBehl } from "./madhur-behl";
import { mirceaRStan } from "./mircea-r-stan";
import { natashaDibaSheybani } from "./natasha-diba-sheybani";
import { nikhilShukla } from "./nikhil-shukla";
import { patrickEHopkins } from "./patrick-e-hopkins";
import { prasannaBalachandran } from "./prasanna-balachandran";
import type { Profile } from "./types";

export {
  DEFAULT_PROFILE_IMAGE,
  defineProfile,
  getProfileImageUrl,
  normalizePaperReference,
  paperReferenceToSearchText,
  paperReferenceToText,
  serializePaperReference,
} from "./types";
export type { PaperReference, PaperReferenceInput, Profile } from "./types";

const retiredDemoProfileSlugs = new Set([
  "david-okafor",
  "elena-petrov",
  "jordan-lee",
  "maya-chen",
  "nina-garcia",
  "samir-al-haddad",
]);

export const profiles: Profile[] = [
  amandaWatson,
  bentonHCalhoun,
  chrisPaolucci,
  christopherGoyne,
  ferdinandoFioretto,
  jonathanLGoodall,
  madhurBehl,
  mirceaRStan,
  natashaDibaSheybani,
  nikhilShukla,
  patrickEHopkins,
  prasannaBalachandran,
];

export function filterRetiredDemoProfiles(items: Profile[]) {
  return items.filter((profile) => !retiredDemoProfileSlugs.has(profile.slug));
}

export function isRetiredDemoProfileSlug(slug: string) {
  return retiredDemoProfileSlugs.has(slug);
}

export const profilesBySlug = profiles.reduce<Record<string, Profile>>(
  (accumulator, profile) => {
    accumulator[profile.slug] = profile;
    return accumulator;
  },
  {}
);

export function getProfileBySlug(slug: string) {
  return profilesBySlug[slug];
}
