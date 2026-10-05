"use client";

import { Avatar } from "@/components/ui/avatar";
import type { TripMember } from "@/lib/trip/types";

export function MemberAvatars({
  members,
  onlineUserIds,
}: {
  members: TripMember[];
  onlineUserIds: string[];
}) {
  const shown = members.slice(0, 4);
  const extra = members.length - shown.length;

  return (
    <div className="flex items-center">
      {shown.map((member, index) => (
        <span
          key={member.id}
          className="-ml-2 rounded-full ring-2 ring-[#F6F1EA] first:ml-0"
          style={{ zIndex: shown.length - index }}
        >
          <Avatar
            name={member.display_name}
            src={member.avatar_url}
            online={onlineUserIds.includes(member.user_id)}
          />
        </span>
      ))}
      {extra > 0 ? (
        <span className="-ml-2 grid size-8 place-items-center rounded-full bg-[#EFE8DE] text-[11px] font-semibold text-[#6F6760] ring-2 ring-[#F6F1EA]">
          +{extra}
        </span>
      ) : null}
    </div>
  );
}
