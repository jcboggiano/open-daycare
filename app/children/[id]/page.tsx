import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import ChildProfileHeader from "@/components/ChildProfileHeader";
import AllergyNote from "@/components/AllergyNote";
import ChildDetails from "@/components/ChildDetails";
import LinkedParents from "@/components/LinkedParents";
import { children, getChildById } from "@/lib/children-data";

export function generateStaticParams() {
  return children.map((child) => ({ id: child.id }));
}

export default function ChildProfilePage(props: PageProps<"/children/[id]">) {
  return (
    <Suspense fallback={null}>
      <ChildProfile params={props.params} />
    </Suspense>
  );
}

async function ChildProfile({
  params,
}: Pick<PageProps<"/children/[id]">, "params">) {
  const { id } = await params;
  const child = getChildById(id);

  if (!child) {
    notFound();
  }

  return (
    <div className="flex min-h-screen bg-[#F6ECDF]">
      <Sidebar active="children" />

      <main className="flex-1 min-w-0 h-screen overflow-y-auto">
        <div className="max-w-[820px] w-full mx-auto px-10 pt-[34px] pb-20">
          <Link
            href="/children"
            className="flex items-center gap-[7px] text-[#94887B] font-bold text-[14px] mb-5"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back to Children
          </Link>

          <div className="flex gap-[26px] items-start flex-wrap">
            <div className="flex-1 min-w-[300px] flex flex-col gap-[18px]">
              <ChildProfileHeader child={child} />
              {child.allergyNote ? (
                <AllergyNote note={child.allergyNote} />
              ) : null}
              <ChildDetails child={child} />
            </div>
            <LinkedParents parents={child.parents ?? []} childName={child.name} />
          </div>
        </div>
      </main>
    </div>
  );
}
