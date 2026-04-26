'use client';
import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const MENTEE_ID = '42c6e959-6d3a-40c8-a558-02b1944105b8';

const QUIZ_QUESTIONS = [
  { question: 'How confident are you in interviews?', options: ['Not at all', 'Somewhat', 'Confident', 'Very confident'] },
  { question: 'How strong is your CV?', options: ['Needs work', 'Average', 'Good', 'Excellent'] },
  { question: 'How clear is your career path?', options: ['Unclear', 'Somewhat clear', 'Clear', 'Very clear'] },
  { question: 'How well do you handle feedback?', options: ['Poorly', 'Okay', 'Well', 'Very well'] },
  { question: 'How prepared are you for your next role?', options: ['Not ready', 'Almost', 'Ready', 'Very ready'] },
];

export default function Dashboard() {
  const [data, setData] = useState({ sessions: [], goals: [], reviews: [], quizResults: [] });
  const [newGoal, setNewGoal] = useState('');
  const [quizStep, setQuizStep] = useState(-1);
  const [quizAnswers, setQuizAnswers] = useState([]);
  const [quizDone, setQuizDone] = useState(false);

  const fetchData = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/${MENTEE_ID}`);
    const json = await res.json();
    setData(json);
  };

  useEffect(() => { fetchData(); }, []);

  const addGoal = async () => {
    if (!newGoal.trim()) return;
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/goals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mentee_id: MENTEE_ID, title: newGoal }),
    });
    setNewGoal('');
    fetchData();
  };

  const updateGoal = async (id, status) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/goals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchData();
  };

  const answerQuiz = (score) => {
    const answers = [...quizAnswers, score];
    setQuizAnswers(answers);
    if (quizStep + 1 >= QUIZ_QUESTIONS.length) {
      const total = QUIZ_QUESTIONS.length * 3;
      const finalScore = answers.reduce((a, b) => a + b, 0);
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mentee_id: MENTEE_ID, score: finalScore, total }),
      }).then(() => { setQuizDone(true); fetchData(); });
    } else {
      setQuizStep(quizStep + 1);
    }
  };

  if (!data) return <p className="text-center mt-20 text-gray-500">Loading dashboard...</p>;

  // Chart data
  const sessionChartData = [
    { name: 'Pending', value: data.sessions.filter(s => s.status === 'pending').length },
    { name: 'Confirmed', value: data.sessions.filter(s => s.status === 'confirmed').length },
    { name: 'Completed', value: data.sessions.filter(s => s.status === 'completed').length },
  ];

  const goalChartData = [
    { name: 'Pending', value: data.goals.filter(g => g.status === 'pending').length },
    { name: 'In Progress', value: data.goals.filter(g => g.status === 'in-progress').length },
    { name: 'Completed', value: data.goals.filter(g => g.status === 'completed').length },
  ];

  const COLORS = ['#f59e0b', '#3b82f6', '#10b981'];

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold mb-2 text-gray-800">My Dashboard</h1>
      <p className="text-gray-500 mb-8">Track your progress and goals</p>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Sessions', value: data.sessions.length },
          { label: 'Goals', value: data.goals.length },
          { label: 'Reviews Given', value: data.reviews.length },
          { label: 'Quiz Score', value: data.quizResults[0] ? `${data.quizResults[0].score}/${data.quizResults[0].total}` : 'N/A' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl shadow p-4 text-center">
            <p className="text-3xl font-bold text-blue-600">{stat.value}</p>
            <p className="text-gray-500 text-sm mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        {/* Sessions Chart */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Sessions Overview</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={sessionChartData}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Goals Chart */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Goals Progress</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={goalChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {goalChartData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        {/* Goals */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">My Goals</h2>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              className="flex-1 border rounded-lg px-3 py-2 text-gray-900 text-sm"
              placeholder="Add a new goal..."
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addGoal()}
            />
            <button onClick={addGoal} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
              Add
            </button>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {data.goals.length === 0 && <p className="text-gray-400 text-sm">No goals yet</p>}
            {data.goals.map((goal) => (
              <div key={goal.id} className="flex items-center justify-between border rounded-lg px-3 py-2">
                <span className="text-sm text-gray-700">{goal.title}</span>
                <select
                  className="text-xs border rounded px-1 py-1 text-gray-700"
                  value={goal.status}
                  onChange={(e) => updateGoal(goal.id, e.target.value)}
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Self-Assessment Quiz */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Self-Assessment Quiz</h2>
          {quizStep === -1 && !quizDone && (
            <div className="text-center">
              <p className="text-gray-500 text-sm mb-4">Assess your career readiness in 5 questions</p>
              <button onClick={() => setQuizStep(0)} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                Start Quiz
              </button>
            </div>
          )}
          {quizStep >= 0 && !quizDone && (
            <div>
              <p className="text-sm text-gray-400 mb-2">Question {quizStep + 1} of {QUIZ_QUESTIONS.length}</p>
              <p className="font-medium text-gray-800 mb-4">{QUIZ_QUESTIONS[quizStep].question}</p>
              <div className="space-y-2">
                {QUIZ_QUESTIONS[quizStep].options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => answerQuiz(i)}
                    className="w-full text-left border rounded-lg px-4 py-2 text-sm hover:bg-blue-50 hover:border-blue-400 text-gray-700"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
          {quizDone && (
            <div className="text-center">
              <p className="text-green-600 font-semibold text-lg">✅ Quiz Complete!</p>
              <p className="text-gray-500 text-sm mt-2">
                Score: {data.quizResults[0]?.score}/{data.quizResults[0]?.total}
              </p>
              <button onClick={() => { setQuizStep(0); setQuizAnswers([]); setQuizDone(false); }}
                className="mt-4 text-blue-600 text-sm underline">
                Retake Quiz
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Recent Sessions</h2>
        {data.sessions.length === 0 && <p className="text-gray-400 text-sm">No sessions yet</p>}
        <div className="space-y-2">
          {data.sessions.map((s) => (
            <div key={s.id} className="flex justify-between items-center border rounded-lg px-4 py-3">
              <div>
                <p className="font-medium text-gray-800">{s.mentor_name}</p>
                <p className="text-xs text-gray-400">{new Date(s.scheduled_time).toLocaleString()}</p>
              </div>
              <div className="flex gap-2 items-center">
                <span className="text-xs text-gray-500">{s.type}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  s.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                  s.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-gray-100 text-gray-600'
                }`}>{s.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}