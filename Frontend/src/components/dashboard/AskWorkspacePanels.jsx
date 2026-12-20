import { useEffect, useState } from "react";
import {
  ArrowUp,
  Check,
  Copy,
  File,
  FileText,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCw,
  Search,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";
import { CircularLoader } from "../Loader.jsx";

const getChatId = (chat) => String(chat.chat_id ?? chat.id ?? "");

const formatTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};

const getHistoryGroup = (value) => {
  if (!value) return "Earlier";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Earlier";

  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const dateStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysAgo = Math.floor((todayStart.getTime() - dateStart.getTime()) / 86_400_000);

  if (daysAgo <= 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  if (daysAgo <= 7) return "Previous 7 days";
  return "Earlier";
};

export function ChatHistoryPanel({
  chats,
  activeChat,
  collapsed,
  onToggleCollapsed,
  onNewChat,
  newChatDisabled = false,
  onSelectChat,
  onRemoveChat,
}) {
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const filteredChats = chats
    .filter((chat) => (chat.title || "Untitled conversation").toLowerCase().includes(query.toLowerCase()))
    .sort((first, second) => new Date(second.updated_at || second.created_at || 0) - new Date(first.updated_at || first.created_at || 0));
  const groupedChats = filteredChats.reduce((groups, chat) => {
    const label = getHistoryGroup(chat.updated_at || chat.created_at);
    const group = groups.get(label) || [];
    group.push(chat);
    groups.set(label, group);
    return groups;
  }, new Map());

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLower === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const searchResults = chats
    .filter((chat) => {
      const searchText = `${chat.title || ""} ${chat.preview || ""} ${chat.last_message || ""}`.toLowerCase();
      return searchText.includes(query.toLowerCase());
    })
    .sort((first, second) => new Date(second.updated_at || second.created_at || 0) - new Date(first.updated_at || first.created_at || 0));

  return (
    <aside className={`workspace-panel workspace-chat-history ${collapsed ? "is-collapsed" : ""}`} aria-label="Chat history">
      <div className="workspace-history-heading">
        <div className="workspace-history-heading-copy">
          <h2>Chat History</h2>
          <span>{chats.length} {chats.length === 1 ? "conversation" : "conversations"}</span>
        </div>
        <div className="workspace-history-actions">
          <button
            type="button"
            className="workspace-history-search-button"
            aria-label="Search chats"
            onClick={() => setSearchOpen(true)}
          >
            <Search size={17} />
          </button>
          <button
            type="button"
            className="workspace-history-toggle"
            aria-label={collapsed ? "Expand chat history" : "Collapse chat history"}
            aria-expanded={!collapsed}
            onClick={onToggleCollapsed}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
          <button type="button" className="workspace-history-new-chat" onClick={onNewChat} disabled={newChatDisabled}>
            <Plus size={18} />
            <span>New chat</span>
          </button>
          <div className="workspace-history-list">
            {groupedChats.size === 0 && (
              <p className="workspace-empty">
                {query ? "No conversations match your search." : "No conversations yet. Start a new chat to see it here."}
              </p>
            )}
            {[...groupedChats.entries()].map(([group, groupChats]) => (
              <section className="workspace-history-group" key={group}>
                <h3>{group}</h3>
                {groupChats.map((chat) => {
                  const chatId = getChatId(chat);
                  const meta = formatTime(chat.updated_at || chat.created_at);

                  return (
                    <article className={String(activeChat) === chatId ? "active" : ""} key={chatId}>
                      <button type="button" className="workspace-history-main" onClick={() => onSelectChat(chat)}>
                        <strong>{chat.title || "Untitled conversation"}</strong>
                        <small>{meta || formatTime(chat.updated_at || chat.created_at) || "Saved"}</small>
                      </button>
                      <button
                        type="button"
                        className="workspace-history-delete"
                        aria-label={`Delete ${chat.title || "conversation"}`}
                        onClick={() => onRemoveChat(chatId)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </article>
                  );
                })}
              </section>
            ))}
          </div>
        </>
      )}
      {searchOpen && (
        <div className="workspace-chat-search-backdrop" role="presentation" onMouseDown={() => setSearchOpen(false)}>
          <section
            className="workspace-chat-search-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Search chats"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <label className="workspace-chat-search-input">
              <Search size={20} aria-hidden="true" />
              <input
                autoFocus
                type="search"
                value={query}
                placeholder="Search chats..."
                onChange={(event) => setQuery(event.target.value)}
              />
              <button type="button" aria-label="Close search" onClick={() => setSearchOpen(false)}>
                <X size={18} />
              </button>
            </label>
            <div className="workspace-chat-search-results">
              <span>{query ? "Search results" : "Recent chats"}</span>
              {searchResults.map((chat) => (
                <button
                  type="button"
                  key={getChatId(chat)}
                  onClick={() => {
                    onSelectChat(chat);
                    setSearchOpen(false);
                  }}
                >
                  <span className="workspace-chat-search-result-icon" />
                  <strong>{chat.title || "Untitled conversation"}</strong>
                  <small>{formatTime(chat.updated_at || chat.created_at) || "Saved conversation"}</small>
                </button>
              ))}
              {!searchResults.length && <p>No conversations match your search.</p>}
            </div>
          </section>
        </div>
      )}
    </aside>
  );
}

export function NewChatSetupPanel({
  documents,
  selectedDocumentIds,
  search,
  onSearchChange,
  onToggleDocument,
  onStartChat,
  creating,
  error,
}) {
  const filteredDocuments = documents.filter((document) => {
    const searchText = `${document.title || ""} ${document.filename || ""} ${document.name || ""}`.toLowerCase();
    return searchText.includes(search.trim().toLowerCase());
  });

  return (
    <section className="workspace-panel workspace-new-chat-panel" aria-labelledby="workspace-new-chat-title">
      <div className="workspace-new-chat-content">
        <div className="workspace-new-chat-intro">
          <span className="workspace-new-chat-kicker"><Sparkles size={14} /> ASK UPOLABDHI</span>
          <h1 id="workspace-new-chat-title">Start with your files.</h1>
          <p>Choose the sources you want to explore. Your new conversation will be grounded in the files you select.</p>
        </div>

        <div className="workspace-new-chat-picker-heading">
          <div>
            <strong>Select files to get started</strong>
            <span>Only ready files can be added to a conversation.</span>
          </div>
          <span className="workspace-new-chat-count" aria-live="polite">
            {selectedDocumentIds.length} selected
          </span>
        </div>

        <label className="workspace-new-chat-search">
          <Search size={18} aria-hidden="true" />
          <span className="workspace-visually-hidden">Search ready files</span>
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search your files"
          />
        </label>

        {error && <p className="workspace-new-chat-error" role="alert">{error}</p>}
        <div className="workspace-new-chat-files" role="group" aria-label="Ready files">
          {filteredDocuments.map((document) => {
            const documentId = String(document.id ?? document.document_id ?? document._id);
            const selected = selectedDocumentIds.includes(documentId);
            const filename = document.filename || document.name || document.title || "Untitled file";
            const extension = filename.includes(".") ? filename.split(".").pop().toUpperCase() : "FILE";

            return (
              <button
                type="button"
                className={`workspace-new-chat-file ${selected ? "selected" : ""}`}
                key={documentId}
                onClick={() => onToggleDocument(documentId)}
                aria-pressed={selected}
              >
                <span className="workspace-new-chat-file-icon"><File size={19} aria-hidden="true" /></span>
                <span className="workspace-new-chat-file-copy">
                  <strong>{document.title || filename}</strong>
                  <small>{extension} <span aria-hidden="true">·</span> Ready to use</small>
                </span>
                <span className="workspace-new-chat-file-check" aria-hidden="true">
                  {selected ? <Check size={16} /> : <span />}
                </span>
              </button>
            );
          })}
          {!filteredDocuments.length && (
            <div className="workspace-new-chat-empty" role="status">
              <span className="workspace-new-chat-empty-icon"><FileText size={20} /></span>
              <strong>{search ? "No matching files" : "No ready files yet"}</strong>
              <p>{search ? "Try another name or clear your search." : "Once your uploaded files are ready, they will appear here."}</p>
            </div>
          )}
        </div>

        <div className="workspace-new-chat-footer">
          <p>{selectedDocumentIds.length ? "Your selection will be attached to this chat." : "Select at least one file to continue."}</p>
          <button
            type="button"
            className="workspace-new-chat-start"
            onClick={onStartChat}
            disabled={!selectedDocumentIds.length || creating}
          >
            {creating ? "Creating chat…" : "Create chat & continue"}
            {!creating && <ArrowUp size={16} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </section>
  );
}

const renderAnswerContent = (text, citations, onCitationSelect) =>
  String(text || "")
    .split(/\n+/)
    .filter((paragraph) => paragraph.trim())
    .map((paragraph, paragraphIndex) => (
      <p key={`paragraph-${paragraphIndex}`}>
        {paragraph.split(/(\[\d+\])/g).map((part, partIndex) => {
          const citationMatch = part.match(/^\[(\d+)\]$/);
          if (!citationMatch) return part;
          const citationIndex = Number(citationMatch[1]) - 1;
          if (!citations[citationIndex]) return part;
          return (
            <button
              className="workspace-inline-citation"
              type="button"
              key={`citation-${partIndex}`}
              onClick={() => onCitationSelect(citationIndex, citations)}
              aria-label={`Show source ${citationIndex + 1}`}
            >
              {part}
            </button>
          );
        })}
      </p>
    ));

export function ConversationPanel({
  title,
  contextCount,
  messages,
  citations,
  error,
  sending,
  question,
  setQuestion,
  suggestedQuestions = [],
  onSendMessage,
  onClearContext,
  sourcesOpen,
  onShowSources,
  onAddDocuments,
  onCitationSelect,
  messagesEndRef,
}) {
  const [feedback, setFeedback] = useState(null);
  const [copiedMessageIndex, setCopiedMessageIndex] = useState(null);
  const [actionNotice, setActionNotice] = useState("");
  const lastQuestion = [...messages].reverse().find((message) => message.role === "user")?.text;
  const lastAssistantIndex = messages.reduce((latestIndex, message, index) => message.role === "assistant" ? index : latestIndex, -1);

  useEffect(() => {
    setFeedback(null);
    setCopiedMessageIndex(null);
    setActionNotice("");
  }, [messages.length]);

  const copyAnswer = async (text, messageIndex) => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard access is unavailable.");
      await navigator.clipboard.writeText(text);
      setCopiedMessageIndex(messageIndex);
      setActionNotice("Answer copied.");
    } catch {
      setActionNotice("Clipboard access is unavailable in this browser.");
    }
  };

  return (
    <section className="workspace-panel workspace-chat-panel" aria-label="Ask উপলব্ধি conversation">
      <div className="workspace-chat-heading">
        <div className="workspace-chat-heading-copy">
          <strong>{title || "New conversation"}</strong>
          <span>{contextCount} {contextCount === 1 ? "document" : "documents"} in context · Answers are grounded in your sources</span>
        </div>
        <div className="workspace-chat-heading-actions">
          {!sourcesOpen && (
            <button type="button" className="workspace-show-sources" onClick={onShowSources}>
              <FileText size={14} /> Sources
            </button>
          )}
          <button type="button" className="workspace-clear-context" onClick={onClearContext}>Clear context</button>
        </div>
      </div>

      {error && <p className="workspace-chat-error" role="alert">{error}</p>}
      <div className="workspace-chat-messages" aria-live="polite">
        {!messages.length && (
          <div className="workspace-ask-empty">
            <span aria-hidden="true">উ</span>
            <div>
              <strong>Welcome to Ask উপলব্ধি</strong>
              <p>Select documents above, then ask a question about their contents.</p>
            </div>
          </div>
        )}
        {messages.map((message, index) => {
          const messageCitations = Array.isArray(message.citations) ? message.citations : [];
          const isLatestAssistant = index === lastAssistantIndex;

          if (message.role !== "assistant") {
            return (
              <div key={`${message.role}-${index}`} className="workspace-message user">
                <div className="workspace-user-bubble">
                  <p>{message.text}</p>
                  {formatTime(message.createdAt) && <time>{formatTime(message.createdAt)}</time>}
                </div>
              </div>
            );
          }

          return (
            <div key={`${message.role}-${index}`} className="workspace-message assistant">
              <span className="workspace-message-mark" aria-hidden="true">উ</span>
              <div className="workspace-answer-card">
                <div className="workspace-answer-heading">
                  <strong>উপলব্ধি</strong>
                  <span>Answering from {messageCitations.length} {messageCitations.length === 1 ? "source" : "sources"}</span>
                </div>
                <div className="workspace-answer-content">
                  {renderAnswerContent(message.text, messageCitations, onCitationSelect)}
                </div>
                {isLatestAssistant && (
                  <div className="workspace-answer-footer">
                    <span className="workspace-answer-confidence">
                      <Check size={13} /> {messageCitations.length ? `Grounded in ${messageCitations.length} ${messageCitations.length === 1 ? "source" : "sources"}` : "Verify against your documents"}
                    </span>
                    <div className="workspace-answer-actions">
                      <button type="button" onClick={() => copyAnswer(message.text, index)}>
                        {copiedMessageIndex === index ? <Check size={12} /> : <Copy size={12} />}
                        {copiedMessageIndex === index ? "Copied" : "Copy"}
                      </button>
                      <button type="button" disabled={sending || !lastQuestion} onClick={() => onSendMessage(undefined, lastQuestion)}>
                        <RotateCw size={12} /> Regenerate
                      </button>
                      <button className={feedback === "useful" ? "selected" : ""} type="button" aria-pressed={feedback === "useful"} onClick={() => setFeedback("useful")}>
                        <ThumbsUp size={12} /> Useful
                      </button>
                      <button className={feedback === "not-useful" ? "selected" : ""} type="button" aria-pressed={feedback === "not-useful"} onClick={() => setFeedback("not-useful")}>
                        <ThumbsDown size={12} /> Not useful
                      </button>
                    </div>
                    {actionNotice && <span className="workspace-action-notice" role="status">{actionNotice}</span>}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {sending && (
          <div className="workspace-thinking" role="status" aria-label="Upolabdhi is preparing an answer">
            <strong>উপলব্ধি</strong>
            <span aria-hidden="true"><i /><i /><i /></span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {suggestedQuestions.length > 0 && (
        <div className="workspace-ask-prompts" aria-label="Suggested prompts">
          {suggestedQuestions.map((prompt) => (
            <button
              type="button"
              key={prompt}
              disabled={sending}
              onClick={() => onSendMessage(undefined, prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>
      )}
      <form className="workspace-composer" onSubmit={onSendMessage}>
        <label className="workspace-visually-hidden" htmlFor="ask-question">Ask a question about your documents</label>
        <textarea
          id="ask-question"
          rows="2"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask anything about your documents..."
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
              event.preventDefault();
              onSendMessage(event);
            }
          }}
        />
        <div className="workspace-composer-footer">
          <div>
            <button type="button" className="workspace-add-documents" onClick={onAddDocuments}>
              <Plus size={13} /> Add documents
            </button>
            <span>Enter to send · Shift + Enter for a new line</span>
          </div>
          <button type="submit" aria-label={sending ? "Sending message" : "Send message"} disabled={!question.trim() || sending}>
            {sending ? <CircularLoader label="Sending" /> : <ArrowUp size={19} />}
          </button>
        </div>
      </form>
      <p className="workspace-composer-note">Grounded AI can make mistakes. Verify important details in the cited sources.</p>
    </section>
  );
}

export function SourcesPanel({ citations, documents, onClose }) {
  return (
    <aside className="workspace-panel workspace-sources-panel" aria-label="Sources for the current answer">
      <div className="workspace-sources-heading">
        <div>
          <h2>Sources</h2>
          <span>{citations.length} {citations.length === 1 ? "source" : "sources"}</span>
        </div>
        <button type="button" aria-label="Close sources panel" onClick={onClose}><X size={18} /></button>
      </div>
      {citations.length ? (
        <div className="workspace-source-list">
          {citations.map((citation, index) => {
            const document = documents.find((item) => String(item.id ?? item.document_id ?? item._id) === String(citation.document_id ?? citation.documentId));
            const filename = document?.filename || citation.filename || document?.title || `Document ${index + 1}`;
            const page = citation.page ?? citation.page_number;

            return (
              <article className="workspace-source-card" key={citation.chunk_id || `${citation.document_id}-${index}`}>
                <div className="workspace-source-card-heading">
                  <div>
                    <span className="workspace-source-field-label">File name</span>
                    <strong>{filename}</strong>
                  </div>
                  <span className="workspace-source-page">{page ? `Page ${page}` : "Page unavailable"}</span>
                </div>
                <div className="workspace-source-chunk">
                  <span className="workspace-source-field-label">Chunk text</span>
                  <p>{citation.text || "The source passage was returned without an excerpt."}</p>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="workspace-empty workspace-source-empty">Sources cited by the current answer will appear here.</p>
      )}
      <p className="workspace-sources-note">Source excerpts are returned with your answer. Verify important details in the original document.</p>
    </aside>
  );
}
