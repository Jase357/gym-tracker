import React, { useEffect, useState } from "react";
import { Plus, Save, Trash2, Upload, Download, ChevronLeft, ChevronRight, CheckCircle2, RefreshCcw, Dumbbell, Timer, Flame } from "lucide-react";

// ------------------------------
// Gym Tracker (BLS style)
// ------------------------------

const DEFAULT_PROGRAM = [
  {
    name: "Day 1 – Chest & Triceps",
    key: "day1",
    exercises: [
      { name: "Bench Press", range: "4–6" },
      { name: "Incline Bench Press", range: "4–6" },
      { name: "Dumbbell Bench Press", range: "6–8" },
      { name: "Triceps Rope Pushdown", range: "8–10" },
    ],
  },
  {
    name: "Day 2 – Back & Calves",
    key: "day2",
    exercises: [
      { name: "Deadlift", range: "4–6" },
      { name: "Pulldown Cable (Narrow)", range: "6–8" },
      { name: "Seated Row (Wide)", range: "6–8" },
      { name: "Standing Calf Raise", range: "8–10" },
    ],
  },
  {
    name: "Day 3 – Shoulders & Abs",
    key: "day3",
    exercises: [
      { name: "DB Shoulder Press", range: "4–6" },
      { name: "Lateral Raise (DB)", range: "8–10" },
      { name: "Rear Lateral Raise (DB)", range: "8–10" },
      { name: "Cable Crunch", range: "12–15" },
    ],
  },
  {
    name: "Day 4 – Legs",
    key: "day4",
    exercises: [
      { name: "Barbell Squat", range: "4–6" },
      { name: "Leg Press", range: "6–8" },
      { name: "Leg Curl", range: "8–10" },
      { name: "Calf Raise Machine", range: "8–10" },
    ],
  },
  {
    name: "Day 5 – Arms",
    key: "day5",
    exercises: [
      { name: "Close-Grip Bench Press", range: "4–6" },
      { name: "Barbell Curl", range: "6–8" },
      { name: "Skull Crusher", range: "6–8" },
      { name: "Hammer Curl (DB)", range: "8–10" },
    ],
  },
];

const LS_KEY = "bls_gym_tracker_v1";

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveState(state) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  } catch {}
}

function todayISO() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function Header({ currentDayIndex, setCurrentDayIndex }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
      <button onClick={() => setCurrentDayIndex((i) => Math.max(0, i - 1))}>
        <ChevronLeft size={20} /> Prev
      </button>
      <h1>Gym Tracker (BLS)</h1>
      <button onClick={() => setCurrentDayIndex((i) => Math.min(DEFAULT_PROGRAM.length - 1, i + 1))}>
        Next <ChevronRight size={20} />
      </button>
    </div>
  );
}

function ExerciseCard({ exercise, session, updateSession }) {
  const sets = session.sets || [];
  const addSet = () => updateSession({ ...session, sets: [...sets, { weight: "", reps: "" }] });
  const removeSet = (i) => {
    const ns = sets.slice();
    ns.splice(i, 1);
    updateSession({ ...session, sets: ns });
  };
  const updateSet = (i, field, value) => {
    const ns = sets.slice();
    ns[i] = { ...ns[i], [field]: value };
    updateSession({ ...session, sets: ns });
  };

  return (
    <div style={{ border: "1px solid #ddd", padding: "1rem", borderRadius: "10px", marginBottom: "1rem" }}>
      <h3>{exercise.name} ({exercise.range} reps)</h3>
      {sets.map((s, i) => (
        <div key={i} style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
          <input
            type="text"
            placeholder="Weight"
            value={s.weight}
            onChange={(e) => updateSet(i, "weight", e.target.value)}
          />
          <input
            type="text"
            placeholder="Reps"
            value={s.reps}
            onChange={(e) => updateSet(i, "reps", e.target.value)}
          />
          <button onClick={() => removeSet(i)}>
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      <button onClick={addSet}>
        <Plus size={16} /> Add Set
      </button>
    </div>
  );
}

export default function App() {
  const [currentDayIndex, setCurrentDayIndex] = useState(0);
  const [date, setDate] = useState(todayISO());
  const [state, setState] = useState(() => loadState() || { sessions: {} });

  const currentDay = DEFAULT_PROGRAM[currentDayIndex];
  const dayKey = `${currentDay.key}:${date}`;
  const session = state.sessions[dayKey] || {
    date,
    exercises: Object.fromEntries(currentDay.exercises.map((e) => [e.name, { sets: [] }])),
  };

  const updateExerciseSession = (exName, value) => {
    const next = {
      ...session,
      exercises: { ...session.exercises, [exName]: value },
    };
    setState((st) => ({
      ...st,
      sessions: { ...st.sessions, [dayKey]: next },
    }));
  };

  useEffect(() => {
    saveState(state);
  }, [state]);

  return (
    <div style={{ padding: "1rem" }}>
      <Header currentDayIndex={currentDayIndex} setCurrentDayIndex={setCurrentDayIndex} />
      <div>
        <label>
          Date:{" "}
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>
      <h2>{currentDay.name}</h2>
      {currentDay.exercises.map((ex) => (
        <ExerciseCard
          key={ex.name}
          exercise={ex}
          session={session.exercises[ex.name]}
          updateSession={(val) => updateExerciseSession(ex.name, val)}
        />
      ))}
      <button
        onClick={() =>
          setState((st) => ({
            ...st,
            sessions: { ...st.sessions, [dayKey]: session },
          }))
        }
      >
        <Save size={16} /> Save Session
      </button>
    </div>
  );
}
