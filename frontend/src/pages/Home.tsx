import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage, formatDate } from '../api';
import type { Post } from '../api';

function excerpt(text: string): string {
  return text.length > 160 ? `${text.slice(0, 160)}...` : text;
}

export default function Home() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listPosts()
      .then(setPosts)
      .catch((err) => setError(errorMessage(err)));
  }, []);

  return (
    <>
      <h1>Posts</h1>
      {error && <p className="error">{error}</p>}
      {!error && posts === null && <p className="muted">Loading...</p>}
      {posts !== null && posts.length === 0 && <p className="muted">No posts yet.</p>}
      {posts?.map((post) => (
        <article key={post.id} className="card">
          <h2>
            <Link to={`/posts/${post.id}`}>{post.title}</Link>
          </h2>
          <p className="meta">
            {post.authorUsername} · {formatDate(post.createdAt)}
          </p>
          <p>{excerpt(post.content)}</p>
        </article>
      ))}
    </>
  );
}
