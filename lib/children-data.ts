export type ParentStatus = "active" | "pending";

export type Parent = {
  id: string;
  name: string;
  initial: string;
  avatarBg: string;
  role: string;
  status: ParentStatus;
};

export type Child = {
  id: string;
  name: string;
  initial: string;
  age: number;
  avatarBg: string;
  avatarFg: string;
  allergyBadge?: string;
  linkedParentsLabel: string;
  allergyNote?: string;
  birthDate?: string;
  room?: string;
  admission?: string;
  parents?: Parent[];
};

export type NewChildInput = {
  fullName: string;
  birthDate: string;
  room: string;
  allergies: string;
  medicalNotes: string;
};

function getAge(birthDate: string): number {
  const [day, month, year] = birthDate.split("/").map(Number);
  const today = new Date();
  const currentMonth = today.getMonth() + 1;
  let age = today.getFullYear() - year;

  if (currentMonth < month || (currentMonth === month && today.getDate() < day)) {
    age -= 1;
  }

  return Math.max(age, 0);
}

export function createChild(input: NewChildInput): Child {
  const name = input.fullName.trim();
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const allergyBadge = input.allergies.split(",")[0].trim().toUpperCase();

  return {
    id: `${slug}-${Date.now()}`,
    name,
    initial: name.charAt(0).toUpperCase(),
    age: getAge(input.birthDate),
    avatarBg: "#C9B6E8",
    avatarFg: "#7B5FC0",
    allergyBadge: allergyBadge || undefined,
    linkedParentsLabel: "no parents linked",
    allergyNote: input.medicalNotes.trim() || undefined,
    birthDate: input.birthDate,
    room: input.room,
  };
}

export const children: Child[] = [
  {
    id: "mateo",
    name: "Mateo Fernández",
    initial: "M",
    age: 3,
    avatarBg: "#A9D9E8",
    avatarFg: "#1F7A93",
    allergyBadge: "PEANUT",
    linkedParentsLabel: "2 parents linked",
    allergyNote: "Peanut allergy. Avoid nuts. Keeps an inhaler in his backpack.",
    birthDate: "Mar 12, 2022",
    room: "Sun",
    admission: "Feb 2025",
    parents: [
      {
        id: "lucia",
        name: "Lucía Fernández",
        initial: "L",
        avatarBg: "#C9B6E8",
        role: "Mom",
        status: "active",
      },
      {
        id: "diego",
        name: "Diego Fernández",
        initial: "D",
        avatarBg: "#A9C7E8",
        role: "Dad",
        status: "pending",
      },
    ],
  },
  {
    id: "sofia",
    name: "Sofía Méndez",
    initial: "S",
    age: 2,
    avatarBg: "#F4B8CC",
    avatarFg: "#C44A7A",
    linkedParentsLabel: "1 parent linked",
  },
  {
    id: "benjamin",
    name: "Benjamín Ruiz",
    initial: "B",
    age: 3,
    avatarBg: "#B9DEC4",
    avatarFg: "#3E8B62",
    linkedParentsLabel: "2 parents linked",
  },
  {
    id: "valentina",
    name: "Valentina Soto",
    initial: "V",
    age: 2,
    avatarBg: "#F4DC8E",
    avatarFg: "#9A7B1E",
    allergyBadge: "LINK",
    linkedParentsLabel: "no parents linked",
  },
  {
    id: "tomas",
    name: "Tomás Díaz",
    initial: "T",
    age: 3,
    avatarBg: "#C9B6E8",
    avatarFg: "#7B5FC0",
    allergyBadge: "LACTOSE",
    linkedParentsLabel: "1 parent linked",
  },
  {
    id: "emma",
    name: "Emma Castro",
    initial: "E",
    age: 2,
    avatarBg: "#F4B8CC",
    avatarFg: "#C44A7A",
    linkedParentsLabel: "1 parent linked",
  },
  {
    id: "lucas",
    name: "Lucas Romero",
    initial: "L",
    age: 3,
    avatarBg: "#A9D9E8",
    avatarFg: "#1F7A93",
    linkedParentsLabel: "1 parent linked",
  },
  {
    id: "olivia",
    name: "Olivia Vega",
    initial: "O",
    age: 2,
    avatarBg: "#B9DEC4",
    avatarFg: "#3E8B62",
    linkedParentsLabel: "1 parent linked",
  },
];

export function getChildById(id: string): Child | undefined {
  return children.find((child) => child.id === id);
}
