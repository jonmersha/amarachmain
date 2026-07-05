import React, { useState, useEffect, useRef } from 'react';
import { Bell, Check, X, User } from 'lucide-react';
import { collection, query, where, orderBy, onSnapshot, updateDoc, doc } from '../lib/db';
import { db } from '../lib/db';
import { useAuth } from '../App';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';

export const NotificationsDropdown = ({ dark = false }: { dark?: boolean }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'user_notifications'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setNotifications(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await updateDoc(doc(db, 'user_notifications', id), { isRead: true });
    } catch (err) {
      console.error("Error marking read:", err);
    }
  };
  
  const handleNotificationClick = (notif: any) => {
    handleMarkAsRead(notif.id);
    setIsOpen(false);
    navigate('/membership');
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2 rounded-xl transition-colors ${
          dark ? 'text-slate-600 hover:bg-slate-100' : 'text-white/70 hover:text-white hover:bg-white/10'
        }`}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 text-left"
          >
            <div className="p-4 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-bold text-slate-900">Notifications</h3>
              {unreadCount > 0 && (
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  <Bell size={24} className="mx-auto mb-2 opacity-20" />
                  <p className="text-sm">No notifications yet</p>
                </div>
              ) : (
                notifications.map(notif => (
                  <div 
                    key={notif.id} 
                    onClick={() => handleNotificationClick(notif)}
                    className={`p-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 cursor-pointer transition-colors relative group ${!notif.isRead ? 'bg-blue-50/30' : ''}`}
                  >
                    {!notif.isRead && (
                      <div className="absolute left-3 top-5 w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    )}
                    <div className="pl-4">
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <h4 className="font-bold text-sm text-slate-900 leading-tight">{notif.title}</h4>
                        {!notif.isRead && (
                          <button 
                            onClick={(e) => handleMarkAsRead(notif.id, e)}
                            className="text-slate-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Mark as read"
                          >
                            <Check size={14} />
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2">{notif.message}</p>
                      <p className="text-[10px] text-slate-400 mt-2">
                        {notif.createdAt && typeof notif.createdAt.toDate === 'function' ? (
                          notif.createdAt.toDate().toLocaleString(undefined, {
                            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                          })
                        ) : (
                          ''
                        )}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            <Link 
              to="/dashboard/updates"
              onClick={() => setIsOpen(false)}
              className="block w-full text-center p-3 text-xs font-bold text-blue-600 hover:bg-blue-50 border-t border-slate-100 transition-colors"
            >
              View Global News & Updates
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
