import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';

const MOCK_POSTS = [
  {
    profile: 'Java Spring Developer',
    exp: 3,
    desc: 'Develop microservices with Spring Boot and MongoDB Atlas.',
    techs: ['Java', 'Spring Boot', 'MongoDB'],
  },
  {
    profile: 'Frontend React Engineer',
    exp: 1,
    desc: 'Build responsive web interfaces in React and TypeScript.',
    techs: ['React', 'TypeScript'],
  },
];

describe('App integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('renders jobs loaded from GET /allPosts and opens job detail modal', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => MOCK_POSTS,
    });

    render(<App />);

    expect(await screen.findByText('Java Spring Developer')).toBeInTheDocument();
    expect(screen.getByText('Frontend React Engineer')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Java Spring Developer'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Role Description')).toBeInTheDocument();
  });

  it('calls GET /posts/{text} when submitting a search query', async () => {
    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => MOCK_POSTS,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [MOCK_POSTS[0]],
      });

    render(<App />);
    await screen.findByText('Frontend React Engineer');

    const input = screen.getByLabelText('Search jobs by keyword');
    fireEvent.change(input, { target: { value: 'Java' } });
    fireEvent.submit(input.closest('form'));

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenLastCalledWith(
        'http://localhost:8013/posts/Java',
        expect.any(Object)
      );
    });

    expect(screen.getByText('Java Spring Developer')).toBeInTheDocument();
    expect(screen.queryByText('Frontend React Engineer')).not.toBeInTheDocument();
  });

  it('submits a new job to POST /addPost and reloads /allPosts', async () => {
    const newJob = {
      profile: 'Platform Engineer',
      exp: 5,
      desc: 'Own Kubernetes clusters and observability tooling across regions.',
      techs: ['Java', 'Spring Boot', 'Docker'],
    };

    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => MOCK_POSTS,
      })
      .mockResolvedValueOnce({
        ok: true,
        text: async () => 'Post added successfully!',
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [newJob, ...MOCK_POSTS],
      });

    render(<App />);
    await screen.findByText('Java Spring Developer');

    fireEvent.click(screen.getByRole('button', { name: /post a job/i }));

    fireEvent.change(screen.getByLabelText(/job profile/i), {
      target: { value: newJob.profile },
    });
    fireEvent.change(screen.getByLabelText(/experience \(years\)/i), {
      target: { value: String(newJob.exp) },
    });
    fireEvent.change(screen.getByLabelText(/role description/i), {
      target: { value: newJob.desc },
    });

    const techInput = screen.getByLabelText(/tech stack/i);
    fireEvent.change(techInput, { target: { value: 'Docker' } });
    fireEvent.keyDown(techInput, { key: 'Enter' });

    fireEvent.click(screen.getByRole('button', { name: /publish job post/i }));

    expect(await screen.findByText('Platform Engineer')).toBeInTheDocument();
    expect(screen.getByText('Post added successfully!')).toBeInTheDocument();
  });
});
