import { useEffect, useLayoutEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { isAxiosError } from "axios";
import api from "../api/axios";
import { Brand } from "../components/Brand";
import { Navbar } from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import Sidebar from "./Sidebar";
import "../chat.css";

export type Message = { role: "user" | "assistant"; content: string; createdAt?: string };
const railQuery = "(min-width: 60rem)";
const starters = [
  { title: "Summarize text", detail: "Find the main takeaways.", prompt: "Summarize the main points of this text: ", icon: "M5 4h14v16H5z M8 8h8m-8 4h8m-8 4h5" },
  { title: "Brainstorm ideas", detail: "Find a fresh starting point.", prompt: "Help me brainstorm a few ideas for ", icon: "M9 16c0-2-3-3-3-7a6 6 0 0 1 12 0c0 4-3 5-3 7z M9 19h6m-5 3h4" },
  { title: "Explain a topic", detail: "Make a tricky idea click.", prompt: "Explain this topic in simple terms: ", icon: "M3 5c4-1 6 0 9 2 3-2 5-3 9-2v13c-4-1-6 0-9 2-3-2-5-3-9-2z M12 7v13" },
];

function CopyResponse({ onClick }: { onClick: () => Promise<void> }) {
  const [result, setResult] = useState("");
  useEffect(() => {
    if (!result) return;
    const timer = window.setTimeout(() => setResult(""), 3000);
    return () => window.clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      await onClick();
      setResult("Copied");
    } catch {
      setResult("Copy unavailable");
    }
  }

  return (
    <button type="button" onClick={copy} className="room-icon-button room-copy" aria-label="Copy response" title={result || "Copy response"}>
      <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></svg>
      <span className="visually-hidden" aria-live="polite">{result}</span>
    </button>
  );
}

export default function Chat() {
  const { user, logout, setUser } = useAuth();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [wide, setWide] = useState(() => window.matchMedia(railQuery).matches);
  const [isSidebarOpen, setIsSidebarOpen] = useState(wide);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [sendError, setSendError] = useState("");
  const drafts = useRef(new Map<string, string>());
  const stopRef = useRef(false);
  const animationRef = useRef<number | null>(null);
  const viewVersion = useRef(0);
  const shellRef = useRef<HTMLDivElement>(null);
  const transcriptRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const followEnd = useRef(true);
  const wasOpen = useRef(isSidebarOpen);

  const displayName = user?.name?.trim();
  const userInitial = Array.from(displayName || user?.email?.trim() || "")[0]?.toUpperCase();
  const isEmpty = !loading && messages.length === 0;

  useLayoutEffect(() => {
    const viewport = window.visualViewport;
    const shell = shellRef.current;
    if (!viewport || !shell) return;
    // Some mobile keyboards resize only the visual viewport. Leave pinch zoom native.
    const fitKeyboard = () => {
      if (viewport.scale === 1) shell.style.setProperty("--room-height", `${viewport.height}px`);
      else shell.style.removeProperty("--room-height");
    };
    fitKeyboard();
    viewport.addEventListener("resize", fitKeyboard);
    return () => viewport.removeEventListener("resize", fitKeyboard);
  }, []);

  useEffect(() => {
    const media = window.matchMedia(railQuery);
    const resize = (event: MediaQueryListEvent) => {
      setWide(event.matches);
      setIsSidebarOpen(event.matches);
    };
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);

  useEffect(() => {
    if (wide && wasOpen.current && !isSidebarOpen) toggleRef.current?.focus();
    wasOpen.current = isSidebarOpen;
  }, [wide, isSidebarOpen]);

  useLayoutEffect(() => {
    const area = transcriptRef.current;
    if (area && followEnd.current) area.scrollTop = area.scrollHeight;
  }, [messages, typing]);

  // Ignore replies and history requests after the user changes conversations.
  function resetView(id: string | null) {
    viewVersion.current++;
    stopRef.current = true;
    if (animationRef.current !== null) window.clearTimeout(animationRef.current);
    animationRef.current = null;
    setIsGenerating(false);
    setTyping(false);
    setLoading(false);
    setLoadError("");
    setSendError("");
    if (conversationId) {
      if (input) drafts.current.set(conversationId, input);
      else drafts.current.delete(conversationId);
    }
    setInput(id ? drafts.current.get(id) || "" : "");
    setConversationId(id);
    followEnd.current = true;
  }

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser && !user) setUser(JSON.parse(savedUser));
    const savedConversationId = localStorage.getItem("conversationId");
    if (savedConversationId) loadConversation(savedConversationId, false);
    return () => {
      viewVersion.current++;
      if (animationRef.current !== null) window.clearTimeout(animationRef.current);
    };
  }, [user, setUser]);

  async function loadConversation(id: string, fromHistory = true) {
    resetView(id);
    setMessages([]);
    setLoading(true);
    if (fromHistory && !wide) setIsSidebarOpen(false);
    const version = viewVersion.current;
    try {
      const { data } = await api.get(`/api/chat/conversation/${id}`);
      if (version !== viewVersion.current) return;
      if (!data.conversation?._id) throw new Error("Invalid conversation data");
      setConversationId(data.conversation._id);
      localStorage.setItem("conversationId", data.conversation._id);
      const sortedMessages = (data.conversation.messages || []).sort((a: Message, b: Message) =>
        a.createdAt && b.createdAt ? Date.parse(a.createdAt) - Date.parse(b.createdAt) : 0
      );
      setMessages(sortedMessages);
    } catch (error) {
      if (version !== viewVersion.current) return;
      console.error("Failed to load conversation", error);
      localStorage.removeItem("conversationId");
      setConversationId(null);
      setLoadError("Couldn’t open this conversation. Select it again to retry.");
    } finally {
      if (version === viewVersion.current) setLoading(false);
    }
  }

  const sendMessage = async () => {
    const content = input.trim();
    if (!content || isGenerating || loading) return;
    const version = ++viewVersion.current;
    const nextMessages: Message[] = [...messages, { role: "user", content }];
    followEnd.current = true;
    stopRef.current = false;
    setLoadError("");
    setInput("");
    setSendError("");
    setMessages(nextMessages);
    setTyping(true);
    setIsGenerating(true);

    try {
      const { data } = await api.post("/api/chat/ask", { conversationId, message: content });
      if (version !== viewVersion.current) return;
      if (data.conversationId) {
        setConversationId(data.conversationId);
        localStorage.setItem("conversationId", data.conversationId);
      }
      if (stopRef.current) return;
      const allMsgs: Message[] = data.conversation?.messages;
      if (!Array.isArray(allMsgs)) throw new Error("Invalid conversation data");
      const lastMsg = allMsgs[allMsgs.length - 1];
      setTyping(false);
      if (lastMsg?.role !== "assistant" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setMessages(allMsgs);
        setIsGenerating(false);
        return;
      }

      const previous = allMsgs.slice(0, -1);
      const chunk = Math.max(3, Math.ceil(lastMsg.content.length / 200));
      let end = 0;
      const animate = () => {
        if (stopRef.current || viewVersion.current !== version) return;
        end = Math.min(end + chunk, lastMsg.content.length);
        setMessages([...previous, { ...lastMsg, content: lastMsg.content.slice(0, end) }]);
        if (end < lastMsg.content.length) {
          animationRef.current = window.setTimeout(animate, 20);
        } else {
          animationRef.current = null;
          setIsGenerating(false);
        }
      };
      animate();
    } catch (error) {
      if (version !== viewVersion.current || stopRef.current) return;
      console.error("Error sending message:", error);
      const response = isAxiosError(error) ? error.response : undefined;
      setMessages(messages);
      setSendError(response?.data?.error || "Couldn’t send your message. Try again.");
      setInput(draft => draft || content);
      setIsGenerating(false);
      setTyping(false);
      if (response?.status === 401) {
        localStorage.removeItem("conversationId");
        setConversationId(null);
      }
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div ref={shellRef} className="room-shell">
      <Navbar name={displayName} onSignOut={logout}>
        <button ref={toggleRef} type="button" className="room-icon-button" hidden={wide && isSidebarOpen}
          aria-label="Open conversations" title="Open conversations" aria-controls="room-history" aria-expanded={isSidebarOpen}
          onClick={() => setIsSidebarOpen(true)}>
          <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></svg>
        </button>
      </Navbar>
      <Sidebar
        onSelect={loadConversation}
        conversationId={conversationId}
        setConversationId={resetView}
        setMessages={setMessages}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        compact={!wide}
        displayName={displayName}
      />
      <div className={`room-page${isEmpty ? " is-empty" : ""}`}>
        <h1 className="visually-hidden">Chat</h1>

        <main ref={transcriptRef} className="room-transcript" aria-label="Conversation" tabIndex={0}
          onScroll={(e) => {
            const area = e.currentTarget;
            followEnd.current = area.scrollHeight - area.scrollTop - area.clientHeight < 64;
          }}>
          {loading ? (
            <p className="room-state room-measure" role="status">Loading conversation…</p>
          ) : messages.length === 0 ? (
            <div className="room-welcome room-measure">
              <div className="room-welcome-type">
                <div className="room-orb" aria-hidden="true" />
                <h2><span>{displayName ? `Hello, ${displayName}` : "Hello there"}</span>How can I help today?</h2>
                {loadError && <p className="room-error" role="alert">{loadError}</p>}
              </div>
            </div>
          ) : (
            <div className="room-entries room-measure" role="log" aria-label="Messages" aria-live="polite" aria-busy={isGenerating}>
              {messages.map((m, i) => (
                <article key={i} className={`room-entry room-entry-${m.role}`} aria-label={m.role === "user" ? "You" : "Hammad GPT"}>
                  <header className="room-byline">
                    {m.role === "user" ? (
                      <>{userInitial && <span aria-hidden="true" className="room-initial">{userInitial}</span>}<strong>You</strong></>
                    ) : <Brand />}
                    {m.createdAt && <time dateTime={m.createdAt}>{new Date(m.createdAt).toLocaleString()}</time>}
                  </header>
                  <div className="room-markdown"><ReactMarkdown>{m.content}</ReactMarkdown></div>
                  {m.role === "assistant" && <CopyResponse onClick={() => navigator.clipboard.writeText(m.content)} />}
                </article>
              ))}
            </div>
          )}
          {typing && <p className="room-pending room-measure" role="status">Writing a response…</p>}
        </main>

        <footer className="room-composer">
          <form className="room-measure room-form" onSubmit={onSubmit}
            onKeyDownCapture={(e) => {
              // Let the input method accept its candidate before treating Enter as send.
              if (e.key === "Enter" && (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229)) e.stopPropagation();
            }}>
            <label className="visually-hidden" htmlFor="room-message">Message</label>
            {sendError && <p className="room-send-error room-error" id="room-send-error" role="alert">{sendError}</p>}
            <div className="room-input-row">
              <input ref={inputRef} id="room-message" type="text" value={input} disabled={loading} aria-describedby={sendError ? "room-send-error" : undefined}
                onChange={(e) => setInput(e.target.value)} placeholder="Ask anything..." autoComplete="off"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (!typing && input.trim()) sendMessage();
                  }
                }} />
              {isGenerating ? (
                <button key="stop" type="button" className="button secondary room-send" aria-label="Stop response" title="Stop response"
                  onClick={() => {
                    stopRef.current = true;
                    if (animationRef.current) {
                      clearTimeout(animationRef.current as number);
                      animationRef.current = null;
                    }
                    setIsGenerating(false);
                    setTyping(false);
                  }}>
                  <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2" /></svg>
                </button>
              ) : (
                <button key="send" type="submit" className="button room-send" aria-label="Send message" title="Send message" disabled={loading || typing || !input.trim()}>
                  <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 3.5 22 12 3 20.5l1.5-7L15 12 4.5 10.5Z" /></svg>
                </button>
              )}
            </div>
          </form>
          {isEmpty && <div className="room-starters room-measure" role="group" aria-label="Conversation starters">
            {starters.map(({ title, detail, prompt, icon }) => (
              <button key={title} type="button" onClick={() => { setInput(prompt); inputRef.current?.focus(); }}>
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d={icon} /></svg>
                <strong>{title}</strong><span>{detail}</span>
              </button>
            ))}
          </div>}
        </footer>
      </div>
    </div>
  );
}
