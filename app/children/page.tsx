import Sidebar from "@/components/Sidebar";
import ChildrenBoard from "@/components/ChildrenBoard";
import { children } from "@/lib/children-data";

export default function ChildrenPage() {
  return (
    <div className="flex min-h-screen bg-[#F6ECDF]">
      <Sidebar active="children" />

      <main className="flex-1 min-w-0 h-screen overflow-y-auto">
        <div className="max-w-[880px] w-full mx-auto px-10 pt-[34px] pb-20">
          <ChildrenBoard initialChildren={children} />
        </div>
      </main>
    </div>
  );
}
