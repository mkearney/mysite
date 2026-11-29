// ---------------------------------------------------------------------------
// content.js
// Everything a visitor reads lives in this one file. Edit it, refresh, done.
// No build step. Strings are escaped before they hit the page, so feel free
// to use quotes, ampersands, and other troublemakers.
// ---------------------------------------------------------------------------

export default {
  name: { first: "Juniper", last: "Vale" },
  initials: "JV",
  role: "Designer & creative technologist",
  description:
    "Juniper Vale designs and builds interfaces that feel like objects. Independent, based in Lisbon.",

  // The whole palette is generated from one hue (0-360, OKLCH).
  // Visitors can shuffle it from the corner widget or the command menu.
  hue: 32,
  huePresets: [32, 145, 262, 350, 85, 200],

  location: { city: "Lisbon", country: "Portugal", timeZone: "Europe/Lisbon" },
  availability: { open: true, text: "Booking projects for spring 2027" },
  email: "hello@example.com",

  hero: {
    // Shown under the name. Keep it to a sentence or two.
    intro:
      "I build interfaces that feel like objects. Things you want to pick up, turn over, and poke a little.",
    // The serif line that sits beside the last name.
    aside: "design & code, in that order, usually",
  },

  marquee: [
    "Interaction design",
    "Creative coding",
    "Design systems",
    "Prototyping",
    "Motion",
    "WebGL",
    "Installations",
    "Type",
  ],

  manifesto:
    "I've spent twelve years making software that people use on purpose. My work sits between design and engineering, which mostly means I prototype the thing instead of describing it in a meeting. I care about how an interface moves, how it responds to a clumsy thumb, and how it behaves on a bad connection at 11pm. Good tools feel obvious. Getting there takes a lot of unobvious work.",

  // style: flow | topo | grid | orbit | bars  (procedural cover art, no images needed)
  projects: [
    {
      slug: "tidal",
      title: "Tidal",
      summary: "A weather app that reads like a tide chart.",
      client: "Halyard",
      year: "2026",
      role: "Design lead, prototyping",
      tags: ["iOS", "SwiftUI", "Metal"],
      hue: 210,
      style: "flow",
      body: [
        "Most weather apps give you a number. Tidal gives you a shape. We plotted the next 48 hours as one continuous curve you can scrub with your thumb, so \"will it rain at five\" takes one glance instead of four taps.",
        "I prototyped eleven versions of the scrubber before anyone opened Figma. The winning one has a little resistance at each hour, like a dial on an old radio. Testers kept playing with it after the session ended, which is the only metric I trust.",
      ],
      metrics: [
        { value: "61%", label: "still opening it daily after 30 days" },
        { value: "4.8", label: "average rating from 22,000 reviews" },
        { value: "14", label: "countries where it was an editor's pick" },
      ],
    },
    {
      slug: "ledger-of-light",
      title: "Ledger of Light",
      summary: "A public wall that turns a city's power use into 4,096 points of light.",
      client: "Lisbon Energy Week",
      year: "2025",
      role: "Concept, creative code, hardware",
      tags: ["Installation", "Rust", "WebGPU"],
      hue: 48,
      style: "grid",
      body: [
        "Every LED maps to one city block. When a neighborhood starts cooking dinner, its corner of the wall warms up. When it goes to bed, it fades.",
        "People stood in front of it for a long time trying to find their own apartment. Several succeeded. One man found his and called his wife to ask why she was running the dryer.",
      ],
      metrics: [
        { value: "4,096", label: "LEDs, each one a city block" },
        { value: "38k", label: "visitors in nine days" },
        { value: "0", label: "fires, which the city appreciated" },
      ],
    },
    {
      slug: "parcel",
      title: "Parcel",
      summary: "A design system for 9,000 delivery drivers and very little patience.",
      client: "Parcelway",
      year: "2024",
      role: "Design systems lead",
      tags: ["Design system", "React", "Tokens"],
      hue: 145,
      style: "orbit",
      body: [
        "We cut 31 shades of blue down to 6 and built 140 components that work in direct sunlight with gloves on. Every tap target is at least 56 pixels. Every color passes contrast at noon in July.",
        "The driver app went from \"fine\" to something people stopped complaining about. In logistics, that counts as a love letter.",
      ],
      metrics: [
        { value: "38%", label: "fewer support tickets in the first quarter" },
        { value: "140", label: "components, documented and tested" },
        { value: "2.3×", label: "faster from design to shipped feature" },
      ],
    },
    {
      slug: "murmur",
      title: "Murmur",
      summary: "An identity for a podcast network that redraws itself every episode.",
      client: "Murmur Audio",
      year: "2023",
      role: "Creative direction, generative design",
      tags: ["Identity", "GLSL", "Web Audio"],
      hue: 320,
      style: "topo",
      body: [
        "Each episode's cover art is drawn from its own waveform. A loud argument makes jagged peaks. A quiet interview makes soft, wide hills. No two covers match.",
        "The system has produced 1,400 covers so far. Nobody has had to open Photoshop on a Friday night since 2023.",
      ],
      metrics: [
        { value: "1,400", label: "covers generated, zero by hand" },
        { value: "12", label: "shows on one visual system" },
        { value: "3", label: "design awards, one of them real gold" },
      ],
    },
    {
      slug: "field-notes",
      title: "Field Notes",
      summary: "An offline-first notebook for botanists who work where the signal doesn't.",
      client: "Herbarium Collective",
      year: "2022",
      role: "Product design, front-end",
      tags: ["PWA", "Svelte", "CRDTs"],
      hue: 95,
      style: "bars",
      body: [
        "It syncs when it can, never loses a sample, and the map still works at the bottom of a canyon.",
        "Twelve botanists field-tested it for a season. One of them dropped it in a river. The app was fine. The phone was not.",
      ],
      metrics: [
        { value: "0", label: "samples lost in 31,000 entries" },
        { value: "12", label: "botanists on four continents" },
        { value: "1", label: "phone lost to a river, app unharmed" },
      ],
    },
  ],

  stats: [
    { value: 12, label: "years doing this" },
    { value: 64, label: "projects shipped" },
    { value: 9, label: "awards, mostly for the work" },
    { value: 2.1, decimals: 1, suffix: "M", label: "people use something I made" },
  ],

  stack: [
    "Figma", "Swift", "TypeScript", "Rust", "GLSL", "WebGPU", "Blender",
    "TouchDesigner", "React", "Svelte", "Arduino", "After Effects", "Python", "Houdini",
  ],

  currently: [
    { label: "Building", value: "A synth that only plays in D minor" },
    { label: "Reading", value: "A Pattern Language, very slowly" },
    { label: "Learning", value: "Portuguese verbs, against my will" },
  ],

  experience: [
    {
      years: "2024 – Now",
      title: "Independent",
      org: "Studio of one",
      note: "Product design and creative engineering for companies that want the thing built, not just drawn.",
    },
    {
      years: "2020 – 2024",
      title: "Design Engineer",
      org: "Lumen & Grain",
      note: "Led prototyping for 30+ launches. Wrote the motion guidelines nobody read, then the component library everybody used.",
    },
    {
      years: "2017 – 2020",
      title: "Interaction Designer",
      org: "Oddfellow Studio",
      note: "Museum installations, a few apps, and one touchscreen the size of a garage door.",
    },
    {
      years: "2014 – 2017",
      title: "Front-end Developer",
      org: "Meridian Bank",
      note: "Learned accessibility, legacy code, and patience. The bank paid for the good keyboard.",
    },
  ],

  testimonials: [
    {
      quote: "Juniper prototyped in an afternoon what our team had been debating for a quarter. Then made it better on Tuesday.",
      name: "Priya Raman",
      role: "VP Product, Halyard",
    },
    {
      quote: "The only designer I've worked with who files bug reports against their own Figma files.",
      name: "Tomás Ferreira",
      role: "CTO, Parcelway",
    },
    {
      quote: "We asked for a logo. We got a living system and a very calm explanation of why we needed one.",
      name: "Inès Moreau",
      role: "Founder, Murmur Audio",
    },
  ],

  notes: [
    {
      title: "Springs, not curves: a practical guide to UI motion",
      date: "Mar 2026",
      read: "8 min",
      excerpt: "Easing curves describe a path. Springs describe a personality. One of these is easier to get right.",
      url: "#",
      hue: 32,
      style: "orbit",
    },
    {
      title: "Your loading spinner should be 400 milliseconds slower",
      date: "Jan 2026",
      read: "5 min",
      excerpt: "Instant feels broken. Too slow feels broken. There's a narrow window where it feels like work happened.",
      url: "#",
      hue: 262,
      style: "bars",
    },
    {
      title: "Everything I know about variable fonts, ranked by usefulness",
      date: "Oct 2025",
      read: "12 min",
      excerpt: "Number one is weight. Number fourteen is a slant axis I have used exactly once, at a wedding.",
      url: "#",
      hue: 145,
      style: "topo",
    },
    {
      title: "We deleted our design system and shipped faster",
      date: "Jun 2025",
      read: "7 min",
      excerpt: "It had 400 components. We used 31. The other 369 were mostly arguments with a Storybook page.",
      url: "#",
      hue: 350,
      style: "grid",
    },
  ],

  contact: {
    heading: ["Got a strange", "*idea?* Good."], // *word* = italic serif
    text: "I take on a handful of projects a year. Tell me what you're making and what's keeping you up at night. I reply within two days, usually sooner.",
  },

  socials: [
    { label: "GitHub", url: "https://github.com/" },
    { label: "LinkedIn", url: "https://www.linkedin.com/" },
    { label: "Are.na", url: "https://www.are.na/" },
    { label: "Instagram", url: "https://www.instagram.com/" },
  ],

  // Linked from the command menu ("View source").
  sourceUrl: "https://github.com/mkearney/mysite",
};
