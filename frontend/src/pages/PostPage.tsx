import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, errorMessage, formatDate } from '../api';
import type { Comment, Post } from '../api';
import { useAuth } from '../useAuth';
import { writeApi } from '../writeApi';

export default function PostPage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [text, setText] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) {
      return;
    }
    Promise.all([api.getPost(id), api.listComments(id)])
      .then(([loadedPost, loadedComments]) => {
        setPost(loadedPost);
        setComments(loadedComments);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!id) {
      return;
    }
    setSubmitError(null);
    setSubmitting(true);
    try {
      const created = await api.createComment(id, text);
      setComments((previous) => [...previous, created]);
      setText('');
    } catch (err) {
      setSubmitError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeletePost() {
    if (!id || !window.confirm('Delete this post and all its comments?')) {
      return;
    }
    setActionError(null);
    try {
      await writeApi.deletePost(id);
      navigate('/');
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  async function handleDeleteComment(commentId: string) {
    if (!window.confirm('Delete this comment?')) {
      return;
    }
    setActionError(null);
    try {
      await writeApi.deleteComment(commentId);
      setComments((previous) => previous.filter((comment) => comment.id !== commentId));
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  if (error) {
    return (
      <>
        <p className="error">{error}</p>
        <Link to="/">Back to posts</Link>
      </>
    );
  }

  if (!post) {
    return <p className="muted">Loading...</p>;
  }

  const isPostOwner = user?.username === post.authorUsername;
  const canManagePost = isPostOwner || isAdmin;

  return (
    <>
      <Link to="/">← All posts</Link>
      <h1>{post.title}</h1>
      <p className="meta">
        {post.authorUsername} · {formatDate(post.createdAt)}
      </p>

      {canManagePost && (
        <div className="actions">
          <Link to={`/posts/${post.id}/edit`} className="button-link">
            Edit
          </Link>
          <button className="danger" onClick={handleDeletePost}>
            Delete
          </button>
        </div>
      )}
      {actionError && <p className="error">{actionError}</p>}

      <p className="content">{post.content}</p>

      <h2>Comments ({comments.length})</h2>
      {comments.length === 0 && <p className="muted">No comments yet.</p>}
      {comments.map((comment) => {
        const canDelete = isAdmin || isPostOwner || user?.username === comment.authorUsername;
        return (
          <div key={comment.id} className="comment">
            <p className="meta">
              {comment.authorUsername} · {formatDate(comment.createdAt)}
            </p>
            <p>{comment.content}</p>
            {canDelete && (
              <button className="danger small" onClick={() => handleDeleteComment(comment.id)}>
                Delete
              </button>
            )}
          </div>
        );
      })}

      {user ? (
        <form className="comment-form" onSubmit={handleSubmit}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a comment..."
            rows={3}
            maxLength={2000}
            required
          />
          {submitError && <p className="error">{submitError}</p>}
          <button type="submit" disabled={submitting || text.trim() === ''}>
            {submitting ? 'Sending...' : 'Add comment'}
          </button>
        </form>
      ) : (
        <p className="muted">
          <Link to="/login">Log in</Link> to leave a comment.
        </p>
      )}
    </>
  );
}
