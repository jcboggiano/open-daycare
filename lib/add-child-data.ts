export const addChildData = {
  cancelLabel: "Cancel",
  title: "Add child",
  saveLabel: "Save",
  fullNameLabel: "FULL NAME",
  fullNamePlaceholder: "E.g. Martina López",
  birthDateLabel: "DATE OF BIRTH",
  birthDatePlaceholder: "dd/mm/yyyy",
  roomLabel: "ROOM",
  allergiesLabel: "ALLERGIES (TAGS)",
  allergiesPlaceholder: "E.g. Peanut, Lactose",
  notesLabel: "MEDICAL NOTES",
  notesPlaceholder: "Instructions, medication, contacts…",
  requiredMessage: "This field is required",
  dateFormatMessage: "Use the format dd/mm/yyyy",
} as const;

export const rooms = ["Sun", "Moon", "Stars"] as const;
export type Room = (typeof rooms)[number];
