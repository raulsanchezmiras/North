import musicMedal from "@/assets/medals/Music.png";
import booksMedal from "@/assets/medals/Books.png";
import cinemaMedal from "@/assets/medals/Cinema.png";
import tvMedal from "@/assets/medals/TV_Series.png";
import gastronomyMedal from "@/assets/medals/Gastronomy.png";
import creativeMedal from "@/assets/medals/Creative_Projects.png";
import artsMedal from "@/assets/medals/Arts_Culture.png";
import travelMedal from "@/assets/medals/Travel.png";
import fitnessMedal from "@/assets/medals/Fitness.png";
import personalMedal from "@/assets/medals/Personal_Goals.png";

export type CategoryKey =
  | "music"
  | "books"
  | "cinema"
  | "tv"
  | "gastronomy"
  | "creative"
  | "arts"
  | "travel"
  | "fitness"
  | "personal";

export type CategoryMeta = {
  key: CategoryKey;
  title: string;
  medal: string;
  defaultTarget: number;
  unit: string;
  description: string;
  suggestedLists: string[];
  metadataFields?: string[];
};

export const CATEGORIES: CategoryMeta[] = [
  {
  key: "music",
  title: "Music Albums",
  medal: musicMedal,
  defaultTarget: 0,
  unit: "albums",
  description: "Keep all the music you've explored in one place.",
  suggestedLists: [
  "Essential Jazz Albums",
  "Post-Punk Essentials",
  "70s Rock Classics",
  "Latin American Sounds",
  "Ambient & Experimental",
  "Debut Albums",
  "Albums Before You Die",
  "Hidden Gems",
  "Live Albums",
  "Vinyl Discoveries",
  ],
  metadataFields: ["artist"],
},
{
  key: "books",
  title: "Books",
  medal: booksMedal,
  defaultTarget: 0,
  unit: "books",
  description: "Every book becomes part of your collection.",
  suggestedLists: [
  "Modern Classics",
  "Lost Literary Gems",
  "Russian Literature",
  "Latin American Boom",
  "Short Stories",
  "First Novels",
  "Books That Changed Me",
  "Contemporary Fiction",
  "Philosophy & Ideas",
  "Books Everyone Lies About Reading",
  "Graphic Novels",
  ],
  metadataFields: ["author"],
},
{
  key: "cinema",
  title: "Movies",
  medal: cinemaMedal,
  defaultTarget: 0,
  unit: "movies",
  description: "Build a collection of the films that will define your year.",
  suggestedLists: [
  "Oscar Winners",
  "Sci-Fi",
  "Foreign cinema",
  "Stanley Kubrick",
  "Italian Cinema",
  "French New Wave",
  "Japanese Classics",
  "90s Cult Movies",
  "Comedy Essentials",
  "Coming of Age",
  "Noir & Neo-Noir",
  "Directors to Discover",
  "Movies Before You Die",
  ],
  metadataFields: ["director"],
},
{
  key: "tv",
  title: "TV Series",
  medal: tvMedal,
  defaultTarget: 0,
  unit: "series or seasons",
  description: "Track every series and every season you've completed.",
  suggestedLists: [
  "The Sopranos",
  "Anime",
  "Comedy Shows",
  "British Series",
  "Nordic Noir",
  "Mini Series",
  "Animated Series",
  "Hidden TV Gems",
  "New Seasons",
  "Cult Series",
  "Mistery",
  ],
  metadataFields: ["season"],
},
{
  key: "gastronomy",
  title: "Gastronomy",
  medal: gastronomyMedal,
  defaultTarget: 0,
  unit: "places",
  description: "Collect the places you'll want to recommend.",
  suggestedLists: [
    "Restaurants",
    "Coffee Shops",
    "Bakeries",
    "Michelin Stars",
    "Italian food",
    "Bravas",
  ],
  metadataFields: ["city"],
},
{
  key: "creative",
  title: "Creative Projects",
  medal: creativeMedal,
  defaultTarget: 0,
  unit: "projects",
  description: "Finish the ideas you've always wanted to complete.",
  suggestedLists: [
    "Write a Novel",
    "Build an App",
    "Start a Podcast",
    "Paintings",
  ],
},
{
  key: "arts",
  title: "Arts & Culture",
  medal: artsMedal,
  defaultTarget: 0,
  unit: "experiences",
  description: "Capture concerts, museums and cultural moments.",
  suggestedLists: [
    "Concerts",
    "Museums",
    "Theatre",
    "Music Festivals",
  ],
  metadataFields: ["venue"],
},
{
  key: "travel",
  title: "Travel",
  medal: travelMedal,
  defaultTarget: 0,
  unit: "trips",
  description: "Remember every journey, from weekend escapes to big adventures.",
  suggestedLists: [
    "Weekend Getaways",
    "Countries",
    "Road Trips",
    "National Parks",
  ],
  metadataFields: ["from", "to"],
},
{
  key: "fitness",
  title: "Fitness",
  medal: fitnessMedal,
  defaultTarget: 0,
  unit: "goals",
  description: "Turn milestones into achievements.",
  suggestedLists: [
    "Run 100 km",
    "First Marathon",
    "50 Workouts",
    "Cycle 500 km",
  ],
},
{
  key: "personal",
  title: "Personal Goals",
  medal: personalMedal,
  defaultTarget: 0,
  unit: "milestones",
  description: "Keep moving towards the milestones that matter.",
  suggestedLists: [
    "Buy a House",
    "Save €10,000",
    "Learn French",
    "Meditate",
  ],
},
];

export const CATEGORY_SUBTITLE: Partial<Record<CategoryKey, string>> = {
  cinema: "Director",
  books: "Author",
  music: "Artist",
  gastronomy: "City",
  tv: "Season",
};

export const CATEGORY_MAP: Record<CategoryKey, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c]),
) as Record<CategoryKey, CategoryMeta>;

export type ExtraField = {
  key: string;
  label: string;
};

export const CATEGORY_EXTRA_FIELDS: Partial<Record<CategoryKey, ExtraField[]>> = {
  cinema: [
    { key: "director", label: "Director" },
  ],
  books: [
    { key: "author", label: "Author" },
  ],
  music: [
    { key: "artist", label: "Artist" },
  ],
  gastronomy: [
    { key: "city", label: "City" },
  ],
  arts: [
    { key: "venue", label: "Venue" },
  ],
  tv: [
    { key: "season", label: "Season" },
  ],
  travel: [
    { key: "start_date", label: "Start date" },
    { key: "end_date", label: "End date" },
  ],
};