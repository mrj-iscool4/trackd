import type {
  DifficultyId,
} from "@/config/difficulties";

export const SCHEDULER_CONFIG = {
  DAYS_AHEAD: 7,

  REPEAT_COOLDOWN_DAYS: 90,

  ALLOW_EXPLICIT: true,

  REQUIRE_PREVIEW: true,

  ARTISTS_PER_RUN: 16,

  TRACKS_PER_ARTIST: 25,

  CHART_TRACKS: 100,

  MAX_SELECTION_ATTEMPTS: 15,

  MIN_TRACK_DURATION: 60,

  MIN_POPULARITY: {
    easy: 800000,
    medium: 700000,
    hard: 600000,
    expert: 500000,
    impossible: 500000,
    grandmaster: 500000,
  } satisfies Record<DifficultyId, number>,
} as const;

export const MAINSTREAM_ARTISTS = [
  // POP
  "Taylor Swift",
  "Ed Sheeran",
  "Ariana Grande",
  "Dua Lipa",
  "Lady Gaga",
  "Katy Perry",
  "Bruno Mars",
  "Adele",
  "Rihanna",
  "Beyoncé",
  "Justin Bieber",
  "Harry Styles",
  "Billie Eilish",
  "Sabrina Carpenter",
  "Olivia Rodrigo",
  "Miley Cyrus",
  "Kesha",
  "Britney Spears",
  "Madonna",
  "Kylie Minogue",
  "Pink",
  "Shakira",
  "Selena Gomez",
  "Sam Smith",
  "Robbie Williams",

  // RAP AND HIP HOP
  "Eminem",
  "Drake",
  "Kendrick Lamar",
  "Travis Scott",
  "Post Malone",
  "Kanye West",
  "50 Cent",
  "Snoop Dogg",
  "Jay-Z",
  "Nicki Minaj",
  "Central Cee",
  "Stormzy",
  "Dave",
  "Tupac",
  "The Notorious B.I.G.",

  // R&B
  "The Weeknd",
  "Usher",
  "Chris Brown",
  "SZA",
  "Ne-Yo",
  "Alicia Keys",
  "Frank Ocean",
  "Destiny's Child",

  // ROCK AND ALTERNATIVE
  "Queen",
  "Coldplay",
  "Oasis",
  "Arctic Monkeys",
  "Imagine Dragons",
  "Linkin Park",
  "Nirvana",
  "Foo Fighters",
  "Green Day",
  "The Killers",
  "Red Hot Chili Peppers",
  "The Beatles",
  "Bon Jovi",
  "Guns N' Roses",
  "AC/DC",
  "Fleetwood Mac",
  "The Rolling Stones",
  "Blur",
  "Radiohead",
  "My Chemical Romance",

  // DANCE AND ELECTRONIC
  "Avicii",
  "Calvin Harris",
  "David Guetta",
  "Swedish House Mafia",
  "Martin Garrix",
  "Daft Punk",
  "Alan Walker",
  "Marshmello",
  "The Chainsmokers",
  "Kygo",
  "Disclosure",
  "Sigala",
  "Clean Bandit",

  // CLASSICS
  "Michael Jackson",
  "Elton John",
  "Whitney Houston",
  "ABBA",
  "Prince",
  "George Michael",
  "Tina Turner",
  "Stevie Wonder",
  "Bee Gees",
  "Earth, Wind & Fire",

  // GROUPS
  "One Direction",
  "Little Mix",
  "Spice Girls",
  "Backstreet Boys",
  "Black Eyed Peas",
  "Maroon 5",
  "The Script",
  "Take That",
  "Westlife",
  "Girls Aloud",

  // UK AND INDIE
  "Lewis Capaldi",
  "George Ezra",
  "James Arthur",
  "Tom Odell",
  "Hozier",
  "Florence + The Machine",
  "Bastille",
  "The 1975",
  "Sam Fender",
  "Lily Allen",
] as const;