import React, { useEffect, useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import {
  markConversationRead,
  sendChatMessage,
  subscribeConversationMessages,
  subscribeUserConversations,
} from '../services/firestoreService';
import { Conversation, Message } from '../types/domain';

interface MessagingPanelProps {
  currentUid: string;
  currentName: string;
  initialConversationId?: string;
}

export const MessagingPanel: React.FC<MessagingPanelProps> = ({
  currentUid,
  currentName,
  initialConversationId,
}) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string>(initialConversationId || '');
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const unsub = subscribeUserConversations(currentUid, (items) => {
      setConversations(items);
      if (!selectedConvId && items.length > 0) {
        setSelectedConvId(items[0].id);
      }
    });
    return unsub;
  }, [currentUid]);

  useEffect(() => {
    if (initialConversationId) setSelectedConvId(initialConversationId);
  }, [initialConversationId]);

  const activeConv = conversations.find((c) => c.id === selectedConvId) || null;

  useEffect(() => {
    if (!activeConv) {
      setMessages([]);
      return;
    }
    void markConversationRead(activeConv.id, currentUid, activeConv.unreadBy);
    const unsub = subscribeConversationMessages(activeConv.id, setMessages);
    return unsub;
  }, [activeConv?.id, currentUid]);

  const getOtherParticipant = (conv: Conversation) => {
    const otherUid = conv.participantIds.find((id) => id !== currentUid) || '';
    const otherName = conv.participantNames[otherUid] || 'Participant';
    return { otherUid, otherName };
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !draft.trim()) return;
    const { otherUid } = getOtherParticipant(activeConv);
    setSending(true);
    try {
      await sendChatMessage({
        conversationId: activeConv.id,
        senderUid: currentUid,
        senderName: currentName,
        recipientUid: otherUid,
        text: draft,
      });
      setDraft('');
    } finally {
      setSending(false);
    }
  };

  if (conversations.length === 0) {
    return (
      <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-10 text-center">
        <MessageSquare className="w-8 h-8 text-[#BC382A] mx-auto mb-3" />
        <h3 className="font-display text-2xl uppercase mb-2">NO CONVERSATIONS YET</h3>
        <p className="text-sm text-[#252525] max-w-md mx-auto">
          Conversations start when organizations message applicants or invited talent, or when
          you initiate a chat from a profile or team view.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[480px]">
      {/* Conversation List */}
      <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#291713]/15 divide-y divide-[#291713]/10 max-h-[520px] overflow-y-auto">
        {conversations.map((conv) => {
          const { otherName } = getOtherParticipant(conv);
          const unread = conv.unreadBy.includes(currentUid);
          const selected = conv.id === activeConv?.id;
          return (
            <button
              key={conv.id}
              type="button"
              onClick={() => setSelectedConvId(conv.id)}
              className={`w-full text-left p-4 transition-colors ${
                selected ? 'bg-[#F5A623]/25' : 'hover:bg-[#F1E9D8]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-bold text-sm text-[#101010] truncate">{otherName}</span>
                {unread && (
                  <span className="text-[11px] font-bold uppercase text-[#BC382A]">Unread</span>
                )}
              </div>
              {conv.contextTitle && (
                <p className="text-[11px] font-semibold text-[#291713]/75 truncate mb-1">
                  {conv.contextTitle}
                </p>
              )}
              <p className="text-xs text-[#252525]/80 truncate">
                {conv.lastMessageText || 'No messages yet'}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Conversation Thread */}
      <div className="md:col-span-8 flex flex-col justify-between bg-[#F1E9D8]/25">
        {activeConv ? (
          <>
            <div className="px-5 py-3.5 bg-[#FFFFFF] border-b border-[#291713]/15">
              <p className="text-sm font-bold text-[#101010]">
                {getOtherParticipant(activeConv).otherName}
              </p>
              <p className="text-xs text-[#252525]/70">
                {activeConv.contextTitle || 'Participant-only secure conversation'}
              </p>
            </div>

            <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[360px]">
              {messages.length === 0 ? (
                <p className="text-xs text-[#252525]/70 text-center py-10">
                  Send the first message below.
                </p>
              ) : (
                messages.map((msg) => {
                  const mine = msg.senderUid === currentUid;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                          mine
                            ? 'bg-[#101010] text-[#F1E9D8]'
                            : 'bg-[#FFFFFF] text-[#101010] border border-[#291713]/15'
                        }`}
                      >
                        <p className="leading-relaxed">{msg.text}</p>
                      </div>
                      <span className="text-[10px] font-mono tabular-nums text-[#252525]/60 mt-1">
                        {msg.senderName} · {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSend}
              className="p-3 bg-[#FFFFFF] border-t border-[#291713]/15 flex items-center gap-2"
            >
              <input
                type="text"
                maxLength={2000}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 px-4 py-2.5 text-sm bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-full focus:outline-none focus:border-[#101010]"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </>
        ) : null}
      </div>
    </div>
  );
};
