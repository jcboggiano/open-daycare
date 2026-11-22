import Sidebar from "@/components/Sidebar";
import ComposerPrompt from "@/components/ComposerPrompt";
import PostCard from "@/components/PostCard";
import { feedPosts } from "@/lib/feed-data";

export default function Home() {
  return (
    <div className="flex min-h-screen bg-[#F6ECDF]">
      <Sidebar active="feed" />

      <main className="flex-1 min-w-0 h-screen overflow-y-auto">
        <div className="max-w-[760px] w-full mx-auto px-10 pt-[34px] pb-20">
          <div className="mb-6">
            <div className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#D9583C] mb-1">
              DAYCARE · SUN ROOM
            </div>
            <h1 className="font-display font-semibold text-[30px] m-0 text-[#3F362E]">
              Hi, Caro
            </h1>
            <p className="mt-[5px] mb-0 text-[#94887B] text-[14.5px]">
              12 children · Tuesday, Jun 17
            </p>
          </div>

          <ComposerPrompt />

          <div className="flex items-center gap-[14px] mb-[14px]">
            <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
              POSTED TODAY
            </span>
            <span className="flex-1 h-px bg-[#E7DAC8]" />
          </div>

          <div className="flex flex-col gap-4">
            {feedPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
