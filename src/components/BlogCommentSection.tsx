import React, { useState, useEffect, useCallback } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  deleteDoc,
  doc as firestoreDoc,
} from '../lib/db';

import { db } from '../lib/db';
import { getImageUrl } from '../lib/api';
import { useAuth, useLanguage } from '../App';
import { BlogComment } from '../types';
import { Button, Textarea } from './ui';
import { MessageCircle, CornerDownRight, Trash2, User } from 'lucide-react';
import { cn } from '../lib/utils';

interface BlogCommentSectionProps {
  blogId: string;
}

export const BlogCommentSection: React.FC<BlogCommentSectionProps> = ({ blogId }) => {
  const { user, profile } = useAuth();
  const { t } = useLanguage();

  const [comments, setComments] = useState<BlogComment[]>([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (!blogId) return;

    const q = query(
      collection(db, 'blog_comments'),
      where('blogId', '==', blogId),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched: BlogComment[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<BlogComment, 'id'>),
      }));
      setComments(fetched);
    }, (error) => {
      console.error('Error in BlogCommentSection listener:', error);
    });

    return unsubscribe;
  }, [blogId]);

  const handleAddComment = useCallback(
    async (content: string) => {
      if (!user || !content.trim()) return;

      try {
        await addDoc(collection(db, 'blog_comments'), {
          blogId,
          userId: user.uid,
          authorName:
            profile?.displayName || user.displayName || 'Anonymous User',
          authorPhotoURL: user.photoURL || '',
          content: content.trim(),
          parentId: null,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        setNewComment('');
      } catch (error) {
        console.error('Error adding comment:', error);
        alert('Failed to post comment. Make sure you are signed in.');
      }
    },
    [user, profile, blogId]
  );

  const handleDelete = async (commentId: string) => {
    if (!commentId) return;

    if (confirm(t('confirm_delete_comment'))) {
      try {
        await deleteDoc(firestoreDoc(db, 'blog_comments', commentId));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const rootComments = comments.filter((c) => !c.parentId);

  const CommentRenderer = ({
    comment,
  }: {
    comment: BlogComment;
  }) => {
    const dtOptions: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    };

    return (
      <div
        dir="ltr"
        className={cn(
          'mt-4 text-left'
        )}
      >
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden">
            {comment.authorPhotoURL ? (
              <img
                src={getImageUrl(comment.authorPhotoURL)}
                alt={comment.authorName}
                className="w-full h-full object-cover"
              />
            ) : (
              <User size={16} className="text-slate-500" />
            )}
          </div>

          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-slate-800">
                {comment.authorName}
              </span>

              <span className="text-xs text-slate-400">
                {comment.createdAt?.seconds
                  ? new Date(comment.createdAt.seconds * 1000).toLocaleDateString(undefined, dtOptions)
                  : t('just_now')}
              </span>
            </div>

            <p className="text-slate-700 text-sm whitespace-pre-wrap">
              {comment.content}
            </p>

            <div className="flex items-center gap-4 pt-1">
              {user &&
                (user.uid === comment.userId || profile?.role === 'admin') && (
                  <button
                    onClick={() => handleDelete(comment.id)}
                    className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="mt-12 pt-8 border-t border-slate-200">
      <h3 className="text-2xl font-bold text-slate-950 flex items-center gap-2 mb-6">
        <MessageCircle className="text-blue-500" />
        {t('discussion')} ({comments.length})
      </h3>

      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 mb-8">
        {user ? (
          <div className="flex flex-col gap-3">
            <span className="text-sm font-semibold text-slate-700">
              {t('leave_comment')}
            </span>

            <Textarea
              dir="ltr"
              placeholder={t('thoughts_placeholder')}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="resize-none min-h-[100px]"
            />

            <div className="flex justify-end">
              <Button onClick={() => handleAddComment(newComment)}>
                {t('post_comment')}
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-4 text-slate-500">
            {t('login_to_participate')}
          </div>
        )}
      </div>

      <div className="space-y-6">
        {rootComments.length > 0 ? (
          rootComments.map((comment) => (
            <CommentRenderer key={comment.id} comment={comment} />
          ))
        ) : (
          <p className="text-slate-500 text-center py-8 italic">
            {t('no_comments')}
          </p>
        )}
      </div>
    </div>
  );
};