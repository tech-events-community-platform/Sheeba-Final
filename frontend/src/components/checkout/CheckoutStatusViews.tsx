import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Clock, X } from 'lucide-react';
import { Button } from '../ui/Button';

export const EventNotFoundView: React.FC = () => (
  <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4 text-black">
    <AlertCircle className="w-12 h-12 text-[#AA767C] mx-auto" />
    <h2 className="font-serif text-2xl font-bold text-black">Event Not Found</h2>
    <p className="text-xs text-gray-700">
      This event link may be invalid or no longer accepting registrations.
    </p>
    <Link to="/login">
      <Button variant="primary" size="sm">
        Back to Sheeba
      </Button>
    </Link>
  </div>
);

export const EventPassedView: React.FC<{
  weekday?: string;
  fullDate?: string;
  rawDate: string;
  backUrl: string;
}> = ({ weekday, fullDate, rawDate, backUrl }) => (
  <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4 animate-fade-in">
    <div className="w-14 h-14 rounded-2xl bg-[#63474D]/10 flex items-center justify-center mx-auto text-[#63474D]">
      <Clock className="w-7 h-7" />
    </div>
    <h2 className="font-serif text-2xl font-bold text-black">This Event Has Passed</h2>
    <p className="text-xs text-gray-700 leading-relaxed">
      This event took place on {weekday ? `${weekday}, ${fullDate}` : rawDate}. Registration has
      closed and new registrations can no longer be processed.
    </p>
    <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
      <Link to={backUrl}>
        <Button variant="outline" size="sm">
          Back to Event
        </Button>
      </Link>
      <Link to="/events">
        <Button variant="primary" size="sm">
          Explore Events
        </Button>
      </Link>
    </div>
  </div>
);

export const ApplicationRejectedView: React.FC<{
  eventTitle: string;
  backUrl: string;
}> = ({ eventTitle, backUrl }) => (
  <div className="w-full py-16 px-4 flex items-center justify-center animate-fade-in">
    <div className="max-w-md w-full mx-auto space-y-6 text-center">
      <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto text-red-700">
        <X className="w-8 h-8" />
      </div>
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-red-700 block">
          Application Status
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-black">
          Application Not Approved
        </h1>
        <p className="text-xs text-gray-700 leading-relaxed">
          We regret to inform you that your registration application for{' '}
          <strong className="text-black">{eventTitle}</strong> was not approved by the event organizer.
        </p>
      </div>
      <div className="flex justify-center gap-3 pt-2">
        <Link to="/events">
          <Button variant="primary" size="sm">
            Explore Events
          </Button>
        </Link>
        <Link to={backUrl}>
          <Button variant="outline" size="sm">
            Back to Event
          </Button>
        </Link>
      </div>
    </div>
  </div>
);
