'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [specialty, setSpecialty] = useState('');
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(false);

  const searchMentors = async () => {
    setLoading(true);
    try {
      const res = await fetch(
  `${process.env.NEXT_PUBLIC_API_URL}/api/mentors/search?specialty=${specialty}`
);
      const data = await res.json();
      setMentors(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">
  Career & Academic Mentorship Platform
</h1>
      <p className="text-center text-gray-500 mb-8">
        Find your perfect mentor and book a session
      </p>

      {/* Search Bar */}
      <div className="max-w-xl mx-auto flex gap-2 mb-8">
        <input
          type="text"
          placeholder="Search by specialty (e.g. Interview, CV Building)"
          className="flex-1 border rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && searchMentors()}
        />
        <button
          onClick={searchMentors}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {/* Mentor Cards */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        {mentors.length === 0 && !loading && (
          <p className="text-gray-400 col-span-2 text-center">
            Search for mentors to get started
          </p>
        )}
        {mentors.map((mentor) => (
          <div key={mentor.id} className="bg-white rounded-xl shadow p-6">
            <div className="flex justify-between items-start mb-2">
              <h2 className="text-xl font-semibold text-gray-800">{mentor.name}</h2>
              {mentor.is_verified && (
                <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                  ✓ Verified
                </span>
              )}
            </div>
            <p className="text-blue-600 text-sm mb-1">{mentor.specialty}</p>
            <p className="text-yellow-500 text-sm mb-1">⭐ {mentor.rating}</p>
            <p className="text-gray-600 text-sm mb-4">${mentor.hourly_rate} / hour</p>
            <Link href={`/book/${mentor.id}`}>
              <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
                Book Session
              </button>
            </Link>
          </div>
        ))}
      </div>
    </main>
  );
}