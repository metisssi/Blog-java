import { useNavigate } from 'react-router-dom';
import PostForm from '../components/PostForm';
import { writeApi } from '../writeApi';
import type { PostInput } from '../writeApi';

export default function NewPost() {
  const navigate = useNavigate();

  async function handleSubmit(data: PostInput) {
    const created = await writeApi.createPost(data);
    navigate(`/posts/${created.id}`);
  }

  return (
    <>
      <h1>New post</h1>
      <PostForm submitLabel="Publish" onSubmit={handleSubmit} />
    </>
  );
}
