export const createPostData = {
  triggerSidebarLabel: "New post",
  triggerComposerLabel: "Share a moment…",
  cancelLabel: "Cancel",
  title: "New post",
  submitLabel: "Post",
  audienceLabel: "TO",
  typeLabel: "TYPE",
  descriptionLabel: "DESCRIPTION",
  descriptionPlaceholder: "Tell us how today went…",
  photosLabel: "PHOTOS",
  addPhotoLabel: "Add",
  wholeRoomLabel: "Whole room",
  requiredMessage: "This field is required",
} as const;

export const postTypes = [
  { id: "meal", label: "Meal", badgeBg: "#9A7B1E", badgeFg: "#fff" },
  { id: "nap", label: "Nap", badgeBg: "#E7DCF6", badgeFg: "#7B5FC0" },
  { id: "activity", label: "Activity", badgeBg: "#2E89A6", badgeFg: "#fff" },
  {
    id: "achievement",
    label: "Achievement",
    badgeBg: "#CFEBD8",
    badgeFg: "#3E9B6C",
  },
  { id: "mood", label: "Mood", badgeBg: "#F9D2DE", badgeFg: "#C56486" },
  { id: "photo", label: "Photo", badgeBg: "#FBD8CC", badgeFg: "#D9684A" },
  {
    id: "announcement",
    label: "Announcement",
    badgeBg: "#CCD8F4",
    badgeFg: "#4E72C8",
  },
] as const;

export type PostTypeId = (typeof postTypes)[number]["id"];
