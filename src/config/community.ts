
export const communityConfig = {
  messages: {
    maxLength: 2000,
    editWindowMinutes: 30,
    pageSize: 50,
    groupingMinutes: 5,
  },

  reactions: {
    maxPerUser: 5,
    maxTypesPerMessage: 20,

    quick: [
      "👍",
      "💚",
      "🔥",
      "😂",
      "🎉",
      "👀",
    ],

    categories: [
      {
        name: "Smileys",
        emojis: [
          "😀", "😂", "😭", "😍",
          "🤔", "😎", "🤣", "😅",
          "😮", "😴", "🤩", "💀",
        ],
      },
      {
        name: "People",
        emojis: [
          "👍", "👎", "👏", "🙌",
          "🤝", "🫡", "👀",
        ],
      },
      {
        name: "Music",
        emojis: [
          "🎵", "🎶", "🎧",
          "🎸", "🎤",
        ],
      },
      {
        name: "Celebration",
        emojis: [
          "🔥", "💚", "🎉", "🏆",
          "💯", "❤️", "✨", "🚀",
        ],
      },
    ],
  },
} as const;

export const COMMUNITY_EMOJIS =
  communityConfig.reactions.categories.flatMap(
    (category) => [...category.emojis]
  );
