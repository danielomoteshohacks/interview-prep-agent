import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { api, jsonBody } from './api';

export interface SessionInfo {
  session_id: number;
  first_question: string;
  company_researched: boolean;
  gap_analysis: { matched_skills: string[]; missing_skills: string[]; alignment_summary: string };
}

interface Evaluation {
  technical_feedback: string;
  behavioral_feedback: string;
  cultural_alignment: string;
  hiring_signal: string;
  next_question: string;
}

interface Exchange {
  question: string;
  answer: string;
  evaluation: Evaluation;
}

export default function Interview({ session, token }: { session: SessionInfo; token: string }) {
  const [history, setHistory] = useState<Exchange[]>([]);
  const [answer, setAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const question = history.length ? history[history.length - 1].evaluation.next_question : session.first_question;
  const gaps = session.gap_analysis;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;
    setIsLoading(true);
    setError('');
    try {
      const evaluation = await api<Evaluation>('/chat', jsonBody('POST', { session_id: session.session_id, answer }), token);
      setHistory([...history, { question, answer, evaluation }]);
      setAnswer(''); // only cleared on success, so a failed send can be retried
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 text-sm space-y-2">
        <p className="font-semibold text-slate-900 dark:text-white">Resume and job fit</p>
        <p>{gaps.alignment_summary}</p>
        <p><span className="font-semibold">Matched:</span> {gaps.matched_skills.join(', ') || 'none'}</p>
        <p><span className="font-semibold">Missing:</span> {gaps.missing_skills.join(', ') || 'none'}</p>
        {!session.company_researched && (
          <p className="text-slate-500">Company web research is turned off on this server, so questions are not company-specific.</p>
        )}
      </div>

      {history.map((item, i) => (
        <div key={i} className="space-y-3">
          <p className="font-semibold text-slate-900 dark:text-white">{item.question}</p>
          <p className="rounded-2xl bg-blue-50 dark:bg-blue-900/20 p-4 whitespace-pre-wrap">{item.answer}</p>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4 text-sm space-y-2">
            <p className="font-bold">Signal: {item.evaluation.hiring_signal}</p>
            <p><span className="font-semibold">Technical:</span> {item.evaluation.technical_feedback}</p>
            <p><span className="font-semibold">Communication:</span> {item.evaluation.behavioral_feedback}</p>
            <p><span className="font-semibold">Culture:</span> {item.evaluation.cultural_alignment}</p>
          </div>
        </div>
      ))}

      <p className="text-lg font-semibold text-slate-900 dark:text-white">{question}</p>
      {error && <div className="p-4 rounded-xl bg-red-50 text-red-600 border border-red-100 text-sm font-medium">{error}</div>}
      <form onSubmit={send} className="space-y-3">
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          maxLength={8000}
          aria-label="Your answer"
          placeholder="Type your answer..."
          className="w-full h-32 p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 outline-none focus:ring-2 focus:ring-blue-600"
        />
        <button
          type="submit"
          disabled={isLoading || !answer.trim()}
          className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex justify-center disabled:opacity-60"
        >
          {isLoading ? <Loader2 className="animate-spin" size={24} /> : 'Send answer'}
        </button>
      </form>
    </div>
  );
}
