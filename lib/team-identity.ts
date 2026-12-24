/** Two clubs share each of these cities, so the city alone does not name a team. */
const SHARED_CITY_NAMES: Readonly<Record<string, string>> = {
  "los-angeles-chargers": "LA Chargers",
  "los-angeles-rams": "LA Rams",
  "new-york-giants": "NY Giants",
  "new-york-jets": "NY Jets",
};

export function shortTeamName(slug: string, cityName: string): string {
  return SHARED_CITY_NAMES[slug] ?? cityName;
}

/** Club websites as linked from https://www.nfl.com/teams/ (read 2026-12-24). */
const CLUB_SITES: Readonly<Record<string, string>> = {
  "arizona-cardinals": "https://www.azcardinals.com/",
  "atlanta-falcons": "https://www.atlantafalcons.com/",
  "baltimore-ravens": "https://www.baltimoreravens.com/",
  "buffalo-bills": "https://www.buffalobills.com/",
  "carolina-panthers": "https://www.panthers.com/",
  "chicago-bears": "https://www.chicagobears.com/",
  "cincinnati-bengals": "https://www.bengals.com/",
  "cleveland-browns": "https://www.clevelandbrowns.com/",
  "dallas-cowboys": "https://www.dallascowboys.com/",
  "denver-broncos": "https://www.denverbroncos.com/",
  "detroit-lions": "https://www.detroitlions.com/",
  "green-bay-packers": "https://www.packers.com/",
  "houston-texans": "https://www.houstontexans.com/",
  "indianapolis-colts": "https://www.colts.com/",
  "jacksonville-jaguars": "https://www.jaguars.com/",
  "kansas-city-chiefs": "https://www.chiefs.com/",
  "las-vegas-raiders": "https://www.raiders.com/",
  "los-angeles-chargers": "https://www.chargers.com/",
  "los-angeles-rams": "https://www.therams.com/",
  "miami-dolphins": "https://www.miamidolphins.com/",
  "minnesota-vikings": "https://www.vikings.com/",
  "new-england-patriots": "https://www.patriots.com/",
  "new-orleans-saints": "https://www.neworleanssaints.com/",
  "new-york-giants": "https://www.giants.com/",
  "new-york-jets": "https://www.newyorkjets.com/",
  "philadelphia-eagles": "https://www.philadelphiaeagles.com/",
  "pittsburgh-steelers": "https://www.steelers.com/",
  "san-francisco-49ers": "https://www.49ers.com/",
  "seattle-seahawks": "https://www.seahawks.com/",
  "tampa-bay-buccaneers": "https://www.buccaneers.com/",
  "tennessee-titans": "https://www.tennesseetitans.com/",
  "washington-commanders": "https://www.commanders.com/",
};

export function clubSiteUrl(slug: string): string | null {
  return CLUB_SITES[slug] ?? null;
}
