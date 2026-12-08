import React from 'react';
import { QrCode } from 'lucide-react';
import type { Ticket } from '../../../types/ticket';
import { TicketPassListItem } from './TicketPassListItem';

interface MyTicketsTabProps {
  tickets: Ticket[];
  highlightedTicketId: string | null;
  onSelectTicket: (ticket: Ticket) => void;
  onPrint: (ticketId: string) => void;
}

export const MyTicketsTab: React.FC<MyTicketsTabProps> = ({
  tickets,
  highlightedTicketId,
  onSelectTicket,
  onPrint,
}) => (
  <div className="space-y-4">
    {tickets.length === 0 ? (
      <div className="bg-white rounded-3xl p-10 text-center border border-[#E8DDD7] space-y-3 shadow-xs">
        <QrCode className="w-10 h-10 text-[#FFA686] mx-auto" />
        <h3 className="font-serif text-base font-bold text-[#2D1F23]">
          No Event Tickets Available
        </h3>
        <p className="text-xs text-[#756366] font-light max-w-md mx-auto">
          You do not have any registered event passes yet. When you register for an event, your digital QR pass will be displayed here for entrance check-in.
        </p>
      </div>
    ) : (
      <div className="grid grid-cols-1 gap-6">
        {tickets.map((ticket) => (
          <TicketPassListItem
            key={ticket.id}
            ticket={ticket}
            isHighlighted={highlightedTicketId === ticket.id}
            onSelectTicket={onSelectTicket}
            onPrint={onPrint}
          />
        ))}
      </div>
    )}
  </div>
);
