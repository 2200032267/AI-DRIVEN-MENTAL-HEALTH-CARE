
import React from 'react';
import { psychologists } from '../data/psychologists';
import PsychologistCard from '../components/PsychologistCard';
import { Users } from 'lucide-react';

const FindPsychologistPage = () => {
  return (
    <div className="p-8 w-full h-screen overflow-y-auto">
      <header className="mb-8">
        <div className="flex items-center mb-4">
            <Users className="h-10 w-10 text-sky-600" />
            <h1 className="ml-4 text-3xl font-bold text-slate-800">Find a Professional</h1>
        </div>
        <p className="mt-1 text-slate-600 max-w-3xl">
          Connecting with a mental health professional is a sign of strength. Below is a list of licensed psychologists available for a confidential chat to discuss what's on your mind.
        </p>
      </header>
      <div className="space-y-6">
        {psychologists.map((psychologist) => (
          <PsychologistCard key={psychologist.id} psychologist={psychologist} />
        ))}
      </div>
    </div>
  );
};

export default FindPsychologistPage;
