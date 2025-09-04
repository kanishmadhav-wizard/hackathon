
'use client';

import { useEffect, useState } from 'react';
import { MyTicketCard } from '@/components/tickets/my-ticket-card';
import { mockUser, mockTickets } from '@/lib/data';
import { Ticket } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';

export default function MyTicketsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [userTickets, setUserTickets] = useState<Ticket[]>([]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);
  
  useEffect(() => {
    if (user) {
      // In a real app, you'd fetch user's tickets from a backend
      // For mock data, we filter by the logged-in user's ID
      const baseTickets = mockTickets.filter((ticket: Ticket) => ticket.userId === user.id);
      
      // Load purchased tickets from localStorage
      const purchasedTickets: Ticket[] = JSON.parse(localStorage.getItem('purchasedTickets') || '[]').map((ticket: any) => ({
        ...ticket,
        departureTime: new Date(ticket.departureTime),
        arrivalTime: new Date(ticket.arrivalTime),
        purchaseDate: new Date(ticket.purchaseDate),
      })).filter((ticket: Ticket) => ticket.userId === user.id);

      // Combine and set the tickets, ensuring no duplicates from mock data
      const allTicketsMap = new Map<string, Ticket>();
      baseTickets.forEach(t => allTicketsMap.set(t.id, t));
      purchasedTickets.forEach(t => allTicketsMap.set(t.id, t));
      
      const allTickets = Array.from(allTicketsMap.values());

      // Sort tickets by departure date
      allTickets.sort((a, b) => new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime());

      setUserTickets(allTickets);
    } else {
      setUserTickets([]);
    }
  }, [user]);

  if (isLoading || !isAuthenticated) {
    return null; // Or a loading spinner
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">My Tickets</h1>
        <p className="text-muted-foreground mt-2">View, manage, and resell your upcoming train tickets.</p>
      </div>
      
      {userTickets.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {userTickets.map((ticket) => (
            <MyTicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-20 border-2 border-dashed border-muted rounded-lg">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-ticket-x w-16 h-16 text-muted-foreground mb-4"><path d="M2 9a3 3 0 0 1 0 6v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a3 3 0 0 1 0-6V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="m15.5 14-5-5"/><path d="m9.5 14 5-5"/></svg>
          <h2 className="text-xl font-semibold font-headline">No Tickets Found</h2>
          <p className="text-muted-foreground mt-2">You don't have any tickets yet. Book a journey to see them here.</p>
        </div>
      )}
    </div>
  );
}
