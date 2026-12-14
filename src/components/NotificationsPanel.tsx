import React from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { markAllNotificationsRead, markNotificationRead } from '../services/firestoreService';
import { NotificationItem } from '../types/domain';

interface NotificationsPanelProps {
  notifications: NotificationItem[];
}

export const NotificationsPanel: React.FC<NotificationsPanelProps> = ({ notifications }) => {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-[#291713]/12">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#BC382A]" />
          <h2 className="font-display text-2xl uppercase">NOTIFICATIONS ({unreadCount} UNREAD)</h2>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllNotificationsRead(notifications)}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#BC382A] hover:underline"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All Read</span>
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="text-sm text-[#252525]/75 py-8 text-center">
          No notifications yet. Activity from applications, invitations, registrations, and
          messages appears here in real time.
        </p>
      ) : (
        <div className="divide-y divide-[#291713]/10">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`py-3.5 flex items-start justify-between gap-4 ${
                n.read ? 'opacity-70' : ''
              }`}
            >
              <div>
                <p className="text-sm font-bold text-[#101010]">{n.title}</p>
                <p className="text-xs text-[#252525] mt-0.5 leading-relaxed">{n.body}</p>
                <p className="text-[11px] font-mono tabular-nums text-[#252525]/60 mt-1">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              {!n.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="text-xs font-bold uppercase tracking-wider text-[#BC382A] hover:underline shrink-0"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
