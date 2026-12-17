import type { ChatData } from "@/components/chat/Chat";
import Chat from "@/components/chat/Chat";
import { CHAT_PROFILE_QUERY } from "@/lib/chat-profile-query";
import { sanityFetch } from "@/sanity/lib/live";

async function ChatWrapper() {
  const { data: chatData } = await sanityFetch({ query: CHAT_PROFILE_QUERY });

  return (
    <div className="h-full w-full">
      {/* Type assertion needed because Sanity query result types are more specific than ChatData */}
      <Chat profile={chatData as ChatData} />
    </div>
  );
}

export default ChatWrapper;
