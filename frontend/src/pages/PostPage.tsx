import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, errorMessage, formatDate } from '../api';
import type { Comment, Post } from '../api';
import { useAuth } from '../useAuth';

export default function PostPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <>
      <Link to="/">← All posts</Link>
      <h1>{post.title}</h1>
      <p className="meta">
        {post.authorUsername} · {formatDate(post.createdAt)}
      </p>
      <p className="content">{post.content}</p>

      <h2>Comments ({comments.length})</h2>
      {comments.length === 0 && <p className="muted">No comments yet.</p>}
      {comments.map((comment) => (
        <div key={comment.id} className="comment">
          <p className="meta">
            {comment.authorUsername} · {formatDate(comment.createdAt)}
          </p>
          <p>{comment.content}</p>
        </div>
      ))}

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
