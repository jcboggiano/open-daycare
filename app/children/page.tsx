import Sidebar from "@/components/Sidebar";
import ChildCard from "@/components/ChildCard";
import ChildrenSearch from "@/components/ChildrenSearch";
import AddChildModal from "@/components/AddChildModal";
import { children } from "@/lib/children-data";

export default function ChildrenPage() {
  return (
    <div className="flex min-h-screen bg-[#F6ECDF]">
      <Sidebar active="children" />

      <main className="flex-1 min-w-0 h-screen overflow-y-auto">
        <div className="max-w-[880px] w-full mx-auto px-10 pt-[34px] pb-20">
          <div className="flex items-end justify-between gap-4 mb-[22px]">
            <div>
              <div className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#D9583C] mb-1">
                MANAGEMENT
              </div>
              <h1 className="font-display font-semibold text-[30px] m-0 text-[#3F362E]">
                Children
              </h1>
            </div>
            <AddChildModal />
          </div>

          <ChildrenSearch />

          <div className="flex items-center gap-3 mb-[14px]">
            <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#3F362E]">
              SUN ROOM
            </span>
            <span className="text-[13px] text-[#A89A8B]">
              {children.length} children
            </span>
            <span className="flex-1 h-px bg-[#E7DAC8]" />
          </div>

          <div className="grid grid-cols-2 gap-[14px]">
            {children.map((child) => (
              <ChildCard key={child.id} child={child} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
