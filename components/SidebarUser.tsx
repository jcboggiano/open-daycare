import { getCurrentUserProfile } from "@/lib/current-user";

const ROLE_LABELS: Record<string, string> = {
  staff: "Staff",
  admin: "Admin",
  parent: "Parent",
};

export default async function SidebarUser() {
  const user = await getCurrentUserProfile();

  if (!user) {
    return null;
  }

  const initial = user.name.charAt(0).toUpperCase();
  const roleLabel = user.role ? ROLE_LABELS[user.role] : null;

  return (
    <>
      <div className="w-[38px] h-[38px] rounded-full bg-[#F2937A] text-white font-display font-semibold text-base flex items-center justify-center shrink-0">
        {initial}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-extrabold text-[14px] text-[#3F362E]">
          {user.name}
        </div>
        {roleLabel ? (
          <div className="text-[12px] text-[#A89A8B]">{roleLabel}</div>
        ) : null}
      </div>
    </>
  );
}
