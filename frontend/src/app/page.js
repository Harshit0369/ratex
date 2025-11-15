export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50">
      <div className="max-w-2xl w-full px-6 py-10 text-center">
        <h1 className="text-3xl font-semibold mb-4">RateX</h1>
        <p className="text-zinc-600 mb-8 text-sm">
          Simple online rating management system. Sign up, sign in, and start giving
          ratings to your items, all powered by Next.js, NextAuth, Express, and MongoDB.
        </p>
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <a
            href="/auth/signin"
            className="px-5 py-2 rounded-full bg-zinc-900 text-white text-sm hover:bg-zinc-800"
          >
            Sign In
          </a>
          <a
            href="/auth/signup"
            className="px-5 py-2 rounded-full border text-sm border-zinc-300 hover:bg-zinc-100"
          >
            Sign Up
          </a>
          <a
            href="/dashboard"
            className="px-5 py-2 rounded-full text-sm text-blue-600 hover:underline"
          >
            Go to Dashboard
          </a>
          <a
            href="/movies"
            className="px-5 py-2 rounded-full text-sm text-green-700 hover:underline"
          >
            View Movies
          </a>
        </div>
      </div>
    </div>
  );
}
