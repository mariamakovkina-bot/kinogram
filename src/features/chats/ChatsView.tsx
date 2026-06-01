import { FormEvent, useMemo, useState } from "react";
import { Avatar } from "../../shared/components/Avatar";
import type { Chat, ChatMessage } from "../../shared/data/mockData";

type ChatsViewProps = {
  chats: Chat[];
  onSendMessage: (chatId: string, message: ChatMessage) => void;
};

export function ChatsView({ chats, onSendMessage }: ChatsViewProps) {
  const [activeChatId, setActiveChatId] = useState(chats[0]?.id ?? "");
  const [messageText, setMessageText] = useState("");
  const activeChat = useMemo(() => chats.find((chat) => chat.id === activeChatId) ?? chats[0], [activeChatId, chats]);

  function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = messageText.trim();
    if (!text || !activeChat) return;
    onSendMessage(activeChat.id, {
      from: "me",
      text,
      time: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
    });
    setMessageText("");
  }

  if (!activeChat) return null;

  return (
    <section className="view active" aria-label="Чаты">
      <div className="chat-layout">
        <aside className="chat-list">
          {chats.map((chat) => (
            <button className={`chat-person ${chat.id === activeChat.id ? "active" : ""}`} type="button" key={chat.id} onClick={() => setActiveChatId(chat.id)}>
              <Avatar label={chat.avatar} />
              <span>
                <strong>{chat.name}</strong>
                <span>{chat.preview}</span>
              </span>
            </button>
          ))}
        </aside>
        <article className="chat-room">
          <header className="chat-header">
            <div>
              <strong>{activeChat.name}</strong>
              <span>{activeChat.status}</span>
            </div>
            <button className="icon-button" type="button" title="Звонок">
              ☎
            </button>
          </header>
          <div className="messages">
            {activeChat.messages.map((message, index) => (
              <div className={`message ${message.from === "me" ? "me" : ""}`} key={`${message.time}-${index}`}>
                {message.text}
                <span className="message-time">{message.time}</span>
              </div>
            ))}
          </div>
          <form className="message-form" onSubmit={submitMessage}>
            <input value={messageText} onChange={(event) => setMessageText(event.target.value)} placeholder="Написать сообщение" />
            <button className="icon-button send" type="submit" title="Отправить">
              ➤
            </button>
          </form>
        </article>
      </div>
    </section>
  );
}
