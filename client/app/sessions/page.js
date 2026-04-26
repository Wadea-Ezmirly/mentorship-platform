'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

const MENTEE_ID = '42c6e959-6d3a-40c8-a558-02b1944105b8';

export default function SessionsPage() {
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/sessions/user/${MENTEE_ID}`)
      .then((r) => r.json())
      .then(setSessions);
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">My Sessions</h1>
      <p className="text-gray-500 mb-8">Join or review your booked sessions</p>

      <div className="max-w-3xl mx-auto space-y-4">
        {sessions.length === 0 && (
          <p className="text-gray-400 text-center">No sessions yet</p>
        )}
        {sessions.map((s) => (
          <div key={s.id} className="bg-white rounded-xl shadow p-6 flex justify-between items-center">
            <div>
              <p className="font-semibold text-gray-800">{s.mentor_name}</p>
              <p className="text-sm text-gray-400">{new Date(s.scheduled_time).toLocaleString()}</p>
              <p className="text-sm text-gray-500 mt-1">{s.type}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`text-xs px-2 py-1 rounded-full ${
                s.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                s.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                'bg-gray-100 text-gray-600'
              }`}>{s.status}</span>
              {s.status === 'confirmed' && (
                <Link href={`/session/${s.id}`}>
                  <button className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700">
                    Join Session
                  </button>
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}