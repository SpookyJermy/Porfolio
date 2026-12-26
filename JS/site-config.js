window.siteConfig = {
  website: {
    name: "Fasih Ud Din",
    logo: "Fasih / 01",
    logoUrl: "index.html",
    pageLogos: {
      "index.html": "Fasih / 01",
      "about.html": "Fasih / 02",
      "contact.html": "Fasih / 03",
      "paws-envy.html": "Fasih / Case 01"
    },
    description: "Full stack developer and AI specialist building thoughtful digital products from Lahore, Pakistan."
  },
  navigation: [
    { title: "Work", url: "index.html#work", activePages: ["index.html", "paws-envy.html"] },
    { title: "About", url: "about.html", activePages: ["about.html"] },
    { title: "Contact", url: "contact.html", activePages: ["contact.html"] }
  ],
  sitemap: [
    {
      title: "Work",
      url: "index.html",
      children: [
        { title: "Paws Envy", url: "paws-envy.html" }
      ]
    },
    { title: "About", url: "about.html" },
    { title: "Contact", url: "contact.html" }
  ],
  socialLinks: {
    facebook: { label: "Facebook", url: "https://example.com/facebook" },
    instagram: { label: "Instagram", url: "https://example.com/instagram" },
    linkedin: { label: "LinkedIn", url: "https://example.com/linkedin" },
    x: { label: "X", url: "https://example.com/x" },
    youtube: { label: "YouTube", url: "https://example.com/youtube" },
    github: { label: "GitHub", url: "https://example.com/github" }
  },
  copyright: {
    startYear: 2025,
    owner: "Fasih Ud Din"
  }
};
