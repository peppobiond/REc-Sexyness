/**
REC Voting App (React single-file) — pink background + heart animation + auto-advance at 3 votes
Reset Quartifinali
*/

import React, { useState } from "react";

const TOURNAMENT_ID = "rec2025";

function qId(round, index) {
  return `r${round}-m${index}`;
}
function getNextMatchInfo(round, index) {
  if (round === 1) return { nextRound: 2, nextIndex: Math.floor(index / 2), slot: index % 2 === 0 ? "A" : "B" };
  if (round === 2) return { nextRound: 3, nextIndex: 0, slot: index % 2 === 0 ? "A" : "B" };
  return null;
}

const INITIAL_PAIRS = [
  ["alyss", "giulia"],
  ["daria", "valentina"],
  ["fizya", "le gemelle"],
  ["angelica", "vicusya"],
];

function buildInitialMatches() {
  const m = {};
  for (let i = 0; i < 4; i++) {
    m[qId(1, i)] = {
      id: qId(1, i),
      round: 1,
      index: i,
      playerA: INITIAL_PAIRS[i][0],
      playerB: INITIAL_PAIRS[i][1],
      votesA: 0,
      votesB: 0,
      winner: null,
    };
  }
  for (let i = 0; i < 2; i++) {
    m[qId(2, i)] = { id: qId(2, i), round: 2, index: i, playerA: null, playerB: null, votesA: 0, votesB: 0, winner: null };
  }
  m[qId(3, 0)] = { id: qId(3, 0), round: 3, index: 0, playerA: null, playerB: null, votesA: 0, votesB: 0, winner: null };
  return m;
}

const LS_TOURNAMENT_KEY = `tournament_${TOURNAMENT_ID}_matches`;

export default function REC() {
  const [matches, setMatches] = useState(buildInitialMatches);
  const [hearts, setHearts] = useState([]);

  function persistLocal(obj) {
    localStorage.setItem(LS_TOURNAMENT_KEY, JSON.stringify(obj));
  }

  function vote(matchId, side, event) {
    setMatches(prev => {
      const m = { ...prev[matchId] };
      if (side === "A") m.votesA = (m.votesA || 0) + 1;
      else m.votesB = (m.votesB || 0) + 1;

      // auto-advance at 3 votes
      if (!m.winner) {
        if ((m.votesA || 0) >= 3) m.winner = m.playerA;
        else if ((m.votesB || 0) >= 3) m.winner = m.playerB;

        if (m.winner) {
          const nxt = getNextMatchInfo(m.round, m.index);
          if (nxt) {
            const nextId = qId(nxt.nextRound, nxt.nextIndex);
            const nm = { ...prev[nextId] };
            nm[nxt.slot === "A" ? "playerA" : "playerB"] = m.winner;
            prev[nextId] = nm;
          }
        }
      }

      const next = { ...prev, [matchId]: m };
      persistLocal(next);
      return next;
    });

    // heart animation
    const rect = event.target.getBoundingClientRect();
    const x = rect.left + rect.width/2;
    const y = rect.top;
    const id = Date.now();
    setHearts(prev => [...prev, { id, x, y }]);
    setTimeout(() => setHearts(prev => prev.filter(h => h.id !== id)), 1000);
  }

  function renderMatch(matchId) {
    const m = matches[matchId];
    if (!m) return <div className="p-4 border rounded">Caricamento…</div>;
    return (
      <div key={matchId} className="p-4 border rounded shadow bg-white/80 relative">
        <div className="text-sm text-gray-600">Round {m.round} - uuuh {m.index}</div>
        <div className="mt-2">
          {['A','B'].map(side => {
            const player = side === 'A' ? m.playerA : m.playerB;
            return (
              <div key={side} className="flex justify-between items-center my-1 relative">
                <div><b>{player || '—'}</b></div>
                <button onClick={(e) => vote(m.id, side, e)} disabled={!player || m.winner} className="px-2 py-1 border rounded">Dammi un bacio</button>
              </div>
            );
          })}
          <div className="mt-2"><b>Vincitore:</b> {m.winner || '—'}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 font-sans relative" style={{ backgroundColor:'#ffd6f0' }}>
      <h1 className="text-3xl font-bold mb-4 text-center">REC 💖</h1>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <h2 className="font-semibold mb-2">Quartifinali</h2>
          {[0,1,2,3].map(i => renderMatch(qId(1,i)))}
        </div>
        <div>
          <h2 className="font-semibold mb-2">Semifinali</h2>
          {[0,1].map(i => renderMatch(qId(2,i)))}
        </div>
        <div>
          <h2 className="font-semibold mb-2">Finale</h2>
          {renderMatch(qId(3,0))}
        </div>
      </div>

      {hearts.map(h => (
        <div key={h.id} className="absolute text-red-500 text-2xl animate-rise" style={{ left:h.x, top:h.y }}>❤️</div>
      ))}

      <div className="mt-6 text-sm text-gray-700 bg-white/70 p-3 rounded-xl">
        <h3 className="font-semibold mb-1">Come condividere:</h3>
        <ul className="list-disc ml-5">
          <li>Pubblica questa app su un servizio gratuito come <b>Netlify</b> o <b>Vercel</b>.</li>
          <li>Su Netlify (https://app.netlify.com/), clicca “New site from Git” o “Deploy manually” e carica la cartella con questo file.</li>
          <li>Condividi il link del sito con i tuoi amici: ogni browser potrà votare per uuuh.</li>
          <li>3 voti fanno avanzare il concorrente automaticamente al turno successivo.</li>
        </ul>
      </div>

      <style>{`
        @keyframes rise {
          0% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-50px) scale(1.2); opacity: 0; }
        }
        .animate-rise {
          animation: rise 1s ease-out forwards;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}