import React, { useState } from 'react';
import { Flag, Send, ShieldBan } from 'lucide-react';
import { NotificationPanel } from '../components/cards/ServiceCards';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { EmptyState } from '../components/ui/CommonUI';
import { useApp } from '../context/AppContext';
import { useUserSidebarNav } from './UserDashboardPages';

export const MessagesPage: React.FC = () => {
  const { messages, sendMessage, blockParticipant, currentUser, showToast } = useApp();
  const nav = useUserSidebarNav();
  const visibleThreads = messages.filter((m) => !currentUser?.blockedUserIds.includes(m.participantId));
  const [selectedId, setSelectedId] = useState(visibleThreads[0]?.id || '');
  const [draft, setDraft] = useState('');

  const activeThread = visibleThreads.find((m) => m.id === selectedId) || visibleThreads[0];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    sendMessage(activeThread.id, draft);
    setDraft('');
  };

  return (
    <DashboardLayout
      title="Messages"
      subtitle="Booking conversations with spam, report, and block safety controls."
      breadcrumb={['SEVA', 'Messages']}
      navItems={nav}
    >
      {visibleThreads.length === 0 ? (
        <EmptyState
          title="No active conversations"
          description="Messages linked to your service bookings appear here."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 overflow-hidden min-h-[460px]">
          {/* Thread List */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E5EAF1] dark:border-slate-800 divide-y divide-[#E5EAF1] dark:divide-slate-800">
            {visibleThreads.map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => setSelectedId(th.id)}
                className={`w-full text-left p-4 transition-colors ${
                  activeThread?.id === th.id
                    ? 'bg-[#2563EB]/10'
                    : 'hover:bg-[#F7F9FC] dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-semibold text-sm text-[#142B4A] dark:text-white truncate">
                    {th.participantName}
                  </span>
                  {th.unreadCount > 0 && (
                    <span className="text-[11px] font-mono font-semibold text-[#2563EB]">{th.unreadCount} new</span>
                  )}
                </div>
                <p className="text-xs text-[#64748B] truncate mt-0.5">
                  {th.bookingId ? `${th.bookingId} · ` : ''}
                  {th.lastMessage}
                </p>
              </button>
            ))}
          </div>

          {/* Active Chat */}
          {activeThread && (
            <div className="lg:col-span-8 flex flex-col justify-between">
              <div className="px-5 py-3.5 border-b border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-semibold text-sm text-[#142B4A] dark:text-white">
                    {activeThread.participantName}
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    {activeThread.participantRole} {activeThread.bookingId ? `· Booking ${activeThread.bookingId}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => showToast({ type: 'warning', title: 'Conversation reported to moderation' })}
                    aria-label="Report conversation"
                    className="p-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#64748B] hover:text-[#DC2626]"
                  >
                    <Flag className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => blockParticipant(activeThread.participantId)}
                    aria-label="Block participant"
                    className="p-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#64748B] hover:text-[#DC2626]"
                  >
                    <ShieldBan className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-5 space-y-3 flex-1 overflow-y-auto max-h-[340px]">
                {activeThread.messages.length === 0 ? (
                  <p className="text-xs text-[#64748B] text-center py-8">Start the conversation below.</p>
                ) : (
                  activeThread.messages.map((m) => {
                    const isSelf = m.senderId === (currentUser?.id || 'user-cust-1');
                    return (
                      <div key={m.id} className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}>
                        <div
                          className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${
                            isSelf
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-[#F7F9FC] dark:bg-slate-800 text-[#182230] dark:text-slate-100 border border-[#E5EAF1] dark:border-slate-700'
                          }`}
                        >
                          <p>{m.text}</p>
                        </div>
                        <span className="text-[11px] text-[#64748B] mt-1">
                          {m.timestamp} · {m.read ? 'Read' : 'Sent'}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={handleSend} className="p-3.5 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a polite message..."
                  aria-label="Write message"
                  className="flex-1 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1746A2] text-white text-sm font-medium"
                >
                  <Send className="w-4 h-4" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export const NotificationsPage: React.FC = () => {
  const nav = useUserSidebarNav();
  return (
    <DashboardLayout
      title="Notification Centre"
      subtitle="Booking alerts, payment updates, verification notices, and platform announcements."
      breadcrumb={['SEVA', 'Notifications']}
      navItems={nav}
    >
      <NotificationPanel />
    </DashboardLayout>
  );
};
