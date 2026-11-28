import { useEffect, useLayoutEffect, useRef, useState } from "react";
import api from "../api/axios";
import type { Message } from "./Chat";

type Conversation = { _id: string; title?: string; updatedAt: string };

type SidebarProps = {
  onSelect: (id: string) => void;
  conversationId: string | null;
  setConversationId: (id: string | null) => void;
  setMessages: (messages: Message[]) => void;
  isOpen: boolean;
  onClose: () => void;
  compact: boolean;
  displayName?: string;
};

export default function Sidebar({
  onSelect, conversationId, setConversationId, setMessages, isOpen, onClose, compact, displayName,
}: SidebarProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const activeId = useRef(conversationId);
  const listVersion = useRef(0);
  const drawerRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => { activeId.current = conversationId; }, [conversationId]);

  // A native mobile dialog handles the focus trap and hides background content from AT.
  useLayoutEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;
    if (isOpen && !drawer.open) drawer.showModal();
    if (!isOpen && drawer.open) drawer.close();
  }, [isOpen, compact]);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchConversations() {
      const version = ++listVersion.current;
      try {
        const { data } = await api.get("/api/chat/conversations", { signal: controller.signal });
        if (version !== listVersion.current || controller.signal.aborted) return;
        const convos: Conversation[] = data.conversations || [];
        setConversations(convos.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)));
        setError(null);
      } catch (err) {
        if (version !== listVersion.current || controller.signal.aborted) return;
        console.error("Failed to load conversations", err);
        setError("Failed to fetch conversations");
      } finally {
        if (version === listVersion.current && !controller.signal.aborted) setLoading(false);
      }
    }
    fetchConversations();
    const interval = window.setInterval(fetchConversations, 30000);
    return () => { controller.abort(); window.clearInterval(interval); };
  }, [conversationId]);

  async function deleteConversation(id: string) {
    setDeleteError("");
    setDeleting(id);
    try {
      await api.delete(`/api/chat/conversation/${id}`);
      listVersion.current++;
      setConversations((prev) => prev.filter((c) => c._id !== id));
      if (activeId.current === id) {
        setConversationId(null);
        setMessages([]);
        localStorage.removeItem("conversationId");
      }
    } catch (err) {
      console.error("Failed to delete conversation", err);
      setDeleteError("Couldn’t delete the conversation. Try again.");
    } finally {
      setDeleting(null);
    }
  }

  function startNewChat() {
    setConversationId(null);
    setMessages([]);
    localStorage.removeItem("conversationId");
    if (compact) onClose();
  }

  const history = (
    <div className="room-rail">
      <nav aria-labelledby="room-history-title" className="room-history-list">
        <header className="room-rail-heading">
          <h2 id="room-history-title">Conversations</h2>
          <button type="button" onClick={onClose} className="room-icon-button" title="Close conversations" aria-label="Close conversations">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </header>
        {loading && <p role="status" className="room-history-note">Loading chats…</p>}
        {error && <p role="status" className="room-history-note room-error">{error}</p>}
        {deleteError && <p role="alert" className="room-history-note room-error">{deleteError}</p>}
        {!loading && !error && conversations.length === 0 && <p className="room-history-note">No chats yet</p>}
        {!loading && conversations.map((c) => (
          <div key={c._id} className="room-history-row" data-current={conversationId === c._id || undefined}>
            <button type="button" onClick={() => onSelect(c._id)} className="room-history-title" title={c.title || "Untitled Chat"}
              aria-current={conversationId === c._id ? "page" : undefined}>
              <span>{c.title || "Untitled Chat"}</span>
              {c.updatedAt && <time dateTime={c.updatedAt}>{new Date(c.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</time>}
            </button>
            <button type="button" onClick={() => deleteConversation(c._id)} className="room-icon-button room-delete"
              disabled={deleting !== null} aria-busy={deleting === c._id} title="Delete conversation"
              aria-label={`Delete conversation: ${c.title || "Untitled Chat"}`}>
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18m-15 0 1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M9 6V3h6v3M10 10v6m4-6v6" /></svg>
            </button>
          </div>
        ))}
      </nav>
      {compact && displayName && <p className="room-drawer-account">{displayName}</p>}
      <div className="room-rail-actions">
        <button type="button" onClick={startNewChat} className="button secondary room-new">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>New chat
        </button>
      </div>
    </div>
  );

  return compact ? (
    <dialog ref={drawerRef} id="room-history" className="room-drawer" aria-labelledby="room-history-title"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      {history}
    </dialog>
  ) : (
    <aside hidden={!isOpen} id="room-history" className="room-sidebar" aria-labelledby="room-history-title">{history}</aside>
  );
}
