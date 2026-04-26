'use client';
import { useState, useEffect } from 'react';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import { use } from 'react';

export default function BookPage({ params }) {
  const { id } = use(params);
  const [mentor, setMentor] = useState(null);
  const [sessionType, setSessionType] = useState('60min');
  const [date, setDate] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/mentors/${id}`)
      .then((r) => r.json())
      .then(setMentor);
  }, [id]);

  const createSession = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/sessions/book`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mentee_id: '42c6e959-6d3a-40c8-a558-02b1944105b8',
        mentor_id: id,
        type: sessionType,
        scheduled_time: date,
      }),
    });
    const data = await res.json();
    return data.id;
  };

  const createOrder = async () => {
    const sId = await createSession();
    setSessionId(sId);
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/payments/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id: sId,
        amount: mentor.hourly_rate,
      }),
    });
    const data = await res.json();
    return data.orderID;
  };

  const onApprove = async (data) => {
    await fetch('http://localhost:5000/api/payments/capture-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderID: data.orderID,
        session_id: sessionId,
      }),
    });
    setBooked(true);
  };

  if (!mentor) return <p className="text-center mt-20">Loading...</p>;

  if (booked) return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow p-10 text-center">
        <h2 className="text-2xl font-bold text-green-600 mb-2">🎉 Booking Confirmed!</h2>
        <p className="text-gray-600">Your session with {mentor.name} has been booked.</p>
      </div>
    </main>
  );

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-lg mx-auto bg-white rounded-xl shadow p-8">
        <h1 className="text-2xl font-bold mb-1 text-gray-800">Book a Session</h1>
        <p className="text-blue-600 mb-6">with {mentor.name} — {mentor.specialty}</p>

        {/* Session Type */}
        <label className="block text-gray-700 font-medium mb-1">Session Type</label>
        <select
          className="w-full border rounded-lg px-4 py-2 mb-4 text-gray-900"
          value={sessionType}
          onChange={(e) => setSessionType(e.target.value)}
        >
          <option value="60min">60 Minutes — ${mentor.hourly_rate}</option>
          <option value="15min">15 Minutes (Trial) — ${(mentor.hourly_rate / 4).toFixed(2)}</option>
        </select>

        {/* Date */}
        <label className="block text-gray-700 font-medium mb-1">Preferred Date & Time</label>
        <input
          type="datetime-local"
          className="w-full border rounded-lg px-4 py-2 mb-6 text-gray-900"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        {/* PayPal Button */}
        {date && (
          <PayPalScriptProvider options={{ clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID }}>
            <PayPalButtons
              createOrder={createOrder}
              onApprove={onApprove}
            />
          </PayPalScriptProvider>
        )}

        {!date && (
          <p className="text-gray-400 text-center text-sm">
            Select a date to proceed with payment
          </p>
        )}
      </div>
    </main>
  );
}