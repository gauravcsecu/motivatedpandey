"use client";

import { useState } from "react";
import { deleteRecord, saveRecord } from "@/app/admin/actions";
import { useAction } from "@/components/admin/collection-editor";

export function MessageActions({ id, isRead }: { id: string; isRead: boolean }) {
  const { pending, run } = useAction();
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <button type="button" className="btn-ghost px-3 py-1.5" disabled={pending}
        onClick={() => run(() => saveRecord("contact_messages", id, { is_read: !isRead }), isRead ? "Marked unread" : "Marked read")}>
        {isRead ? "Mark unread" : "Mark read"}
      </button>
      {confirm ? (
        <>
          <button type="button" className="btn bg-red-700 px-3 py-1.5 text-white" disabled={pending}
            onClick={() => run(() => deleteRecord("contact_messages", id), "Deleted")}>Confirm delete</button>
          <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => setConfirm(false)}>Cancel</button>
        </>
      ) : (
        <button type="button" className="btn-ghost px-3 py-1.5 text-red-700" onClick={() => setConfirm(true)}>Delete</button>
      )}
    </div>
  );
}
