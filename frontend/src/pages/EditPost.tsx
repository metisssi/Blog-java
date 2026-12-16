import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, errorMessage } from '../api';
import type { Post } from '../api';
import PostForm from '../components/PostForm';
import { useAuth } from '../useAuth';
import { writeApi } from '../writeApi';
import type { PostInput } from '../writeApi';

export default function EditPost() {
  const { id } = useParams<{ id: string }>();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      return;
    }
    api
      .getPost(id)
      .then(setPost)
      .catch((err) => setError(errorMessage(err)));
  }, [id]);

  async function handleSubmit(data: PostInput) {
    if (!id) {
      return;
    }
    await writeApi.updatePost(id, data);
    navigate(`/posts/${id}`);
  }

  if (error) {
    return <p className="error">{error}</p>;
  }
  if (!post) {
    return <p className="muted">Loading...</p>;
  }
  if (post.authorUsername !== user?.username && !isAdmin) {
    return (
      <>
        <p className="error">You can edit only your own posts.</p>
        <Link to={`/posts/${post.id}`}>Back to the post</Link>
      </>
    );
  }

  return (
    <>
      <h1>Edit post</h1>
      <PostForm
        initial={{ title: post.title, content: post.content }}
        submitLabel="Save"
        onSubmit={handleSubmit}
      />
    </>
  );
}
