type RushStatus = "open" | "coming soon" | "closed";

// Change this setting and redeploy to switch the whole site.
const status: RushStatus = "closed";

// Update these details before announcing a new term.
const season = "Fall 2026";
const week = "Week 2 of Fall Quarter";
const siteUrl = "https://rush.akpsiatucsd.com/";
const interestFormUrl =
  "https://docs.google.com/forms/d/e/1FAIpQLSdJYewWBkiy7ryWcwB5a617X8uvAwhsMndle5C3pDKCZ_h_Pw/viewform";
export const aboutVideo = "/about/fall26rushteaser.mp4";
const contacts = {
  email: "akpfall2026@gmail.com",
  chairs: [
    { name: "Jacqueline He", phone: "(626) 454-0312", tel: "+16264540312" },
    { name: "Belle Bao", phone: "(626) 390-3697", tel: "+16263903697" },
  ],
};

const presets = {
  open: {
    detailsLabel: "Rush details & application",
    label: `${season} recruitment`,
    headline: "Rush is open.",
    detail: `${week} · All majors welcome`,
  },
  "coming soon": {
    detailsLabel: "Rush details",
    label: `${season} recruitment`,
    headline: "Rush is coming soon.",
    detail: "Express interest now and check back for rush dates.",
  },
  closed: {
    detailsLabel: "Visit the rush website",
    label: "Recruitment",
    headline: "Rush is closed.",
    detail: "Rush with us next time!",
  },
};

function getRushTheme(status: RushStatus) {
  return {
    ...presets[status],
    status,
    season,
    recruitmentHref: siteUrl,
    interestFormUrl: status === "closed" ? null : interestFormUrl,
    contacts: status === "open" ? contacts : null,
  };
}

export const rush = getRushTheme(status);
