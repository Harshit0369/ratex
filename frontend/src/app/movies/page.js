"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../auth-context";

const MOVIES = [
  { id: "inception", title: "Inception" },
  { id: "interstellar", title: "Interstellar" },
  { id: "dark-knight", title: "The Dark Knight" },
  { id: "dune", title: "Dune" },
];

function computeStats(ratings) {
  if (!ratings.length) return { count: 0, avg: 0 };
  const sum = ratings.reduce((acc, r) => acc + (r.score || 0), 0);
  return { count: ratings.length, avg: sum / ratings.length };
}

export default function MoviesPage() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function load() {
      try {
        const baseUrl =
          process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";
        const entries = await Promise.all(
          MOVIES.map(async (movie) => {
            const res = await fetch(
              `${baseUrl}/api/ratings?itemId=${movie.id}`
            );
            const ratings = await res.json();
            const stats = computeStats(Array.isArray(ratings) ? ratings : []);
            return [movie.id, stats];
          })
        );
        const map = {};
        entries.forEach(([id, stats]) => {
          map[id] = stats;
        });
        setData(map);
      } catch (e) {
        setData({});
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="text-sm text-zinc-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-semibold">You must sign in</h1>
          <p className="text-sm text-zinc-600">
            Please <a href="/auth/signin" className="text-blue-600">sign in</a> to view the movies list.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex justify-center py-10 px-4">
      <div className="w-full max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Movies</h1>
            <p className="text-sm text-zinc-600">
              Browse movies, see their average ratings, and go to the dashboard to
              review them.
            </p>
          </div>
          <a
            href="/dashboard"
            className="text-sm px-3 py-1 rounded bg-zinc-900 text-white hover:bg-zinc-800"
          >
            Open dashboard
          </a>
        </div>

        {loading ? (
          <div className="text-sm text-zinc-600">Loading ratings...</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {MOVIES.map((movie) => {
              const stats = data[movie.id] || { count: 0, avg: 0 };
              const avgDisplay = stats.count
                ? stats.avg.toFixed(1)
                : "No ratings";
              return (
                <div
                  key={movie.id}
                  className="bg-white rounded-lg shadow p-4 flex flex-col justify-between"
                >
                  <div>
                    <h2 className="text-lg font-medium mb-1">{movie.title}</h2>
                    <p className="text-sm text-zinc-600 mb-3">
                      Average rating: {avgDisplay}
                      {stats.count ? " / 5" : ""}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {stats.count} review{stats.count === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="mt-4">
                    <a
                      href="/dashboard"
                      className="inline-block text-xs px-3 py-1 rounded-full border border-zinc-300 hover:bg-zinc-100"
                    >
                      Rate this movie
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
