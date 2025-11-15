"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../auth-context";

const MOVIES = [
  { id: "inception", title: "Inception" },
  { id: "interstellar", title: "Interstellar" },
  { id: "dark-knight", title: "The Dark Knight" },
  { id: "dune", title: "Dune" },
];

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const [ratings, setRatings] = useState([]);
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedMovieId, setSelectedMovieId] = useState(MOVIES[0]?.id || "");

  useEffect(() => {
    if (user && selectedMovieId) {
      fetchRatings();
    }
  }, [user, selectedMovieId]);

  async function fetchRatings() {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000"}/api/ratings?itemId=${selectedMovieId}`
      );
      const data = await res.json();
      setRatings(Array.isArray(data) ? data : []);
    } catch (err) {
      setRatings([]);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user?.id) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000"}/api/ratings`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            itemId: selectedMovieId,
            score: Number(score),
            comment,
          }),
        }
      );
      if (!res.ok) {
        setError("Failed to submit rating");
      } else {
        setComment("");
        await fetchRatings();
      }
    } catch (err) {
      setError("Failed to submit rating");
    } finally {
      setLoading(false);
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">Loading...</div>
    );
  }

  if (!user && !authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-semibold">You must sign in</h1>
          <p className="text-sm text-zinc-600">
            Please <a href="/auth/signin" className="text-blue-600">sign in</a> to view the dashboard.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex justify-center py-10 px-4">
      <div className="w-full max-w-3xl bg-white rounded-lg shadow p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">RateX Dashboard</h1>
            <p className="text-sm text-zinc-600">
              Logged in as {user.email}
            </p>
          </div>
          <button
            onClick={() => {
              logout();
              router.push("/");
            }}
            className="text-sm px-3 py-1 rounded bg-zinc-900 text-white hover:bg-zinc-800"
          >
            Sign out
          </button>
        </div>

        <section className="space-y-3">
          <h2 className="text-sm font-medium text-zinc-600">Select a movie</h2>
          <select
            value={selectedMovieId}
            onChange={(e) => setSelectedMovieId(e.target.value)}
            className="border rounded px-3 py-2 text-sm max-w-xs"
          >
            {MOVIES.map((movie) => (
              <option key={movie.id} value={movie.id}>
                {movie.title}
              </option>
            ))}
          </select>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-medium">
            Give a rating for {MOVIES.find((m) => m.id === selectedMovieId)?.title || "this movie"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium">Score</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScore(s)}
                    className={`w-8 h-8 rounded-full text-sm border flex items-center justify-center ${
                      score === s
                        ? "bg-zinc-900 text-white border-zinc-900"
                        : "bg-white text-zinc-800 border-zinc-300 hover:bg-zinc-100"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Comment</label>
              <textarea
                className="w-full border rounded px-3 py-2 text-sm"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded bg-zinc-900 text-white text-sm hover:bg-zinc-800 disabled:opacity-60"
            >
              {loading ? "Submitting..." : "Submit rating"}
            </button>
          </form>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-medium">
            Ratings for {MOVIES.find((m) => m.id === selectedMovieId)?.title || "this movie"}
          </h2>
          {ratings.length === 0 ? (
            <p className="text-sm text-zinc-600">No ratings yet.</p>
          ) : (
            <ul className="space-y-2">
              {ratings.map((r) => (
                <li
                  key={r._id}
                  className="border rounded px-3 py-2 text-sm flex justify-between items-start"
                >
                  <div>
                    <p className="font-medium">Score: {r.score}/5</p>
                    {r.comment && (
                      <p className="text-zinc-700 mt-1">{r.comment}</p>
                    )}
                  </div>
                  <span className="text-xs text-zinc-500">
                    {new Date(r.createdAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
