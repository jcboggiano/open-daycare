export const linkParentData = {
  triggerLabel: "Link another parent",
  title: "Link a parent",
  subtitlePrefix: "to",
  nameLabel: "PARENT NAME",
  namePlaceholder: "E.g. Diego Fernández",
  emailLabel: "EMAIL",
  emailPlaceholder: "email@example.com",
  relationshipLabel: "RELATIONSHIP",
  codeLabel: "INVITATION CODE",
  codeExpires: "Expires in 7 days",
  submitLabel: "Send invitation",
  infoMessage:
    "We'll send an email with a code so they can activate their account. They will only see {childName}'s feed.",
  requiredMessage: "This field is required",
  invalidEmailMessage: "Enter a valid email",
} as const;

export const relationships = ["Mom", "Dad", "Guardian"] as const;
export type Relationship = (typeof relationships)[number];

export function generateInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 5; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
