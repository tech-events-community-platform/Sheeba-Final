import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/Button';
import type { User } from '../../types/user';

interface Props {
  eventId: string;
  isPassed: boolean;
  isFull: boolean;
  isAlreadyRegistered: boolean;
  isAuthenticated: boolean;
  user: User | null | undefined;
  onRegisterClick: () => void;
}

export const PublicEventRegistrationBlock: React.FC<Props> = ({
  eventId,
  isPassed,
  isFull,
  isAlreadyRegistered,
  isAuthenticated,
  user,
  onRegisterClick,
}) => (
  <div className="space-y-4 pt-1">
    <div className="flex items-center justify-between pb-2 border-b border-[#E8DDD7]/70">
      <span className="text-xs font-bold uppercase tracking-wider text-[#756366]">Registration</span>
      {isPassed ? (
        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-300">
          Event Ended • Registration Closed
        </span>
      ) : isFull ? (
        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
          Registration Full / Closed
        </span>
      ) : null}
    </div>

    {isPassed ? null : isAlreadyRegistered ? (
      <div className="space-y-3 pt-1 text-left">
        <div className="flex items-center justify-start gap-2 text-xs font-semibold text-emerald-800">
          <img src="/tick.webp" alt="Done" className="w-5 h-5 object-contain shrink-0" />
          <span>You are registered for this event!</span>
        </div>
        <div className="flex justify-start gap-3 pt-1">
          <Link to={`/app/ticket/${eventId}`}>
            <Button variant="primary" size="sm">View Entry Pass</Button>
          </Link>
          <Link to="/app/badges">
            <Button variant="outline" size="sm">View Badges</Button>
          </Link>
        </div>
      </div>
    ) : (
      <div className="space-y-3 pt-1">
        {isAuthenticated && user ? (
          <div className="space-y-1 text-left">
            <p className="font-serif text-sm sm:text-base font-bold text-[#2D1F23]">Welcome, {user.name}!</p>
            {user.role === 'ORGANIZER' && (
              <p className="text-xs text-[#756366]">
                Signed in with Organizer account. Registering will link to your personal Attendee profile so you can collect verified badges.
              </p>
            )}
          </div>
        ) : (
          <p className="font-serif text-sm sm:text-base font-bold text-[#2D1F23] text-left">
            Welcome! Create an attendee account or sign in to register and earn verifiable badges.
          </p>
        )}

        {isFull ? (
          <div className="p-3 text-left text-xs font-bold text-gray-500">Registration is full</div>
        ) : (
          <div className="flex justify-start pt-1">
            <Button
              variant="primary"
              size="sm"
              className="px-8 py-2.5 text-xs font-bold rounded-xl shadow-xs hover:shadow-sm cursor-pointer"
              onClick={onRegisterClick}
            >
              Register
            </Button>
          </div>
        )}
      </div>
    )}
  </div>
);
