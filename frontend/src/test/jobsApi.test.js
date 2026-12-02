import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchAllPosts, searchPosts, addPost, ApiError } from '../api/jobsApi';

describe('jobsApi', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches and normalizes all posts from GET /allPosts', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        { profile: ' Java Developer ', desc: 'Build REST APIs', exp: '2', techs: ['Java', null, 'Spring'] },
      ],
    });

    const posts = await fetchAllPosts('http://localhost:8013/');
    expect(globalThis.fetch).toHaveBeenCalledWith('http://localhost:8013/allPosts', expect.any(Object));
    expect(posts).toEqual([
      {
        profile: 'Java Developer',
        desc: 'Build REST APIs',
        exp: 2,
        techs: ['Java', 'Spring'],
      },
    ]);
  });

  it('URL-encodes query when calling GET /posts/{text}', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });

    await searchPosts('Spring Boot', 'http://localhost:8013');
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:8013/posts/Spring%20Boot',
      expect.any(Object)
    );
  });

  it('falls back to GET /allPosts when search query is blank', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });

    await searchPosts('   ', 'http://localhost:8013');
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:8013/allPosts',
      expect.any(Object)
    );
  });

  it('sends JSON to POST /addPost and reads plain-text response', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => 'Post added successfully!',
    });

    const result = await addPost(
      {
        profile: 'Backend Engineer',
        exp: 3,
        desc: 'Spring Boot & MongoDB services',
        techs: ['Java', 'MongoDB'],
      },
      'http://localhost:8013'
    );

    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:8013/addPost',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      })
    );
    expect(result.message).toBe('Post added successfully!');
  });

  it('throws ApiError on non-OK HTTP responses', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => 'Database unreachable',
    });

    await expect(fetchAllPosts('http://localhost:8013')).rejects.toThrow(ApiError);
  });
});
