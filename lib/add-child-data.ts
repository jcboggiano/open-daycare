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
  invalidDateMessage: "Enter a valid date",
} as const;

export const rooms = ["Sun", "Moon", "Stars"] as const;
export type Room = (typeof rooms)[number];

export function isValidDateFormat(value: string): boolean {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (!match) return false;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  if (year === 0 || month < 1 || month > 12) return false;

  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31,
  ];

  return day >= 1 && day <= daysInMonth[month - 1];
}
