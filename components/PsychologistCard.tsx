
import React from 'react';
import { Link } from 'react-router-dom';
import type { Psychologist } from '../types';
import { MessageSquare, Mail, Phone } from 'lucide-react';

const PsychologistCard = ({ psychologist }: { psychologist: Psychologist }) => {
  const { id, name, avatar, specialties, bio, email, phone } = psychologist;

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200 transition-all duration-300 hover:shadow-lg hover:border-sky-300">
      <div className="flex items-start space-x-4">
        <img src={avatar} alt={name} className="w-24 h-24 rounded-full border-4 border-slate-100" />
        <div className="flex-1">
          <h3 className="text-xl font-bold text-slate-800">{name}</h3>
          <div className="flex flex-wrap gap-2 mt-2">
            {specialties.map((specialty) => (
              <span key={specialty} className="px-2.5 py-1 text-xs font-medium text-sky-800 bg-sky-100 rounded-full">
                {specialty}
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-4 text-slate-600">{bio}</p>
      <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="text-sm text-slate-500 space-y-2">
            <div className="flex items-center">
                <Mail className="w-4 h-4 mr-2" /> <span>{email}</span>
            </div>
            <div className="flex items-center">
                <Phone className="w-4 h-4 mr-2" /> <span>{phone}</span>
            </div>
        </div>
        <Link
          to={`/app/chat/${id}`}
          className="inline-flex items-center justify-center px-5 py-2.5 bg-sky-600 text-white font-semibold rounded-lg shadow-md hover:bg-sky-700 transition-colors duration-200"
        >
          <MessageSquare className="w-4 h-4 mr-2" />
          Chat Now
        </Link>
      </div>
    </div>
  );
};

export default PsychologistCard;
