export type PostKind = "achievement" | "activity" | "announcement";

export type FeedPost = {
  id: string;
  kind: PostKind;
  author: string;
  authorInitial: string;
  time: string;
  audience: string;
  body: string;
  likes: number;
  comments: number;
  photoLabel?: string;
};

export const feedPosts: FeedPost[] = [
  {
    id: "post-1",
    kind: "achievement",
    author: "Mateo",
    authorInitial: "M",
    time: "14:20",
    audience: "Mateo's family",
    body: "He used the potty all by himself for the first time! He was so happy to tell everyone. A big step.",
    likes: 3,
    comments: 1,
  },
  {
    id: "post-2",
    kind: "activity",
    author: "Mateo",
    authorInitial: "M",
    time: "09:40",
    audience: "Mateo's family",
    body: "We painted with tempera this morning. Mateo chose blue for everything and focused hard on mixing colors.",
    likes: 5,
    comments: 2,
    photoLabel: "Photo · painting with tempera",
  },
  {
    id: "post-3",
    kind: "announcement",
    author: "General announcement",
    authorInitial: "",
    time: "07:50",
    audience: "the whole room",
    body: "On Friday morning we're going to the park. Remember to send a cap and a small bottle of water.",
    likes: 8,
    comments: 0,
  },
];

export const postKindStyles: Record<
  PostKind,
  { label: string; badgeBg: string; badgeFg: string }
> = {
  achievement: { label: "ACHIEVEMENT", badgeBg: "#CFEBD8", badgeFg: "#3E9B6C" },
  activity: { label: "ACTIVITY", badgeBg: "#C7E7F1", badgeFg: "#2E89A6" },
  announcement: { label: "ANNOUNCEMENT", badgeBg: "#CCD8F4", badgeFg: "#4E72C8" },
};
