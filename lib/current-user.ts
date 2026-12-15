import { cookies } from "next/headers";
import { io } from "next/cache";
import { createClient } from "@/utils/supabase/server";

export type CurrentUser = {
  name: string;
  role: "staff" | "parent" | "admin" | null;
};

export async function getCurrentUserProfile(): Promise<CurrentUser | null> {
  await io();
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("users")
    .select("full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  return {
    name: profile?.full_name?.trim() || user.email || "User",
    role: (profile?.role as CurrentUser["role"]) ?? null,
  };
}
