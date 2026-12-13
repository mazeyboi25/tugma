import { MessageCircle } from "lucide-react";
import "./MessagesPage.css";

function MessagesPage() {
  return (
    <div className="messages-page">
      <header>
        <h1>Messages</h1>
        <p>Keep employer conversations close to the application they belong to.</p>
      </header>

      <div className="messages-empty">
        <MessageCircle size={20} strokeWidth={1.7} />
        <span>No messages yet.</span>
      </div>
    </div>
  );
}

export default MessagesPage;
