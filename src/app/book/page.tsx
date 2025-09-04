
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { add, format } from "date-fns";
import {
  CalendarIcon,
  Loader2,
  Search,
  TrainFront,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { Ticket } from "@/types";
import { useRouter } from "next/navigation";
import { PassengerDetailsDialog, PassengerDetailsFormValues } from "@/components/tickets/passenger-details-dialog";


const locations = [
    'Agra Cantt (AGC)',
    'Ahmedabad Junction (ADI)',
    'Ajmer Junction (AII)',
    'Allahabad Junction (ALD)',
    'Alappuzha (ALLP)',
    'Alwar (AWR)',
    'Ambala Cantt Junction (UMB)',
    'Amritsar Junction (ASR)',
    'Anand Vihar Terminal (ANVT)',
    'Aurangabad (AWB)',
    'Ayodhya (AY)',
    'Barddhaman Junction (BWN)',
    'Bareilly (BE)',
    'Bathinda Junction (BTI)',
    'Bengaluru City (SBC)',
    'Bhopal Junction (BPL)',
    'Bhubaneswar (BBS)',
    'Bikaner Junction (BKN)',
    'Bilaspur Junction (BSP)',
    'Chandigarh (CDG)',
    'Chennai Central (MAS)',
    'Chennai Egmore (MS)',
    'Chhatrapati Shivaji Terminus (CST)',
    'Coimbatore Junction (CBE)',
    'Cuttack (CTC)',
    'Dadar (DR)',
    'Darjeeling (DJ)',
    'Dehradun (DDN)',
    'Delhi Junction (DLI)',
    'Dhanbad Junction (DHN)',
    'Durgapur (DGR)',
    'Ernakulam Junction (ERS)',
    'Erode Junction (ED)',
    'Faridabad (FDB)',
    'Firozpur Cantt (FZR)',
    'Gandhinagar Jaipur (GADJ)',
    'Gaya Junction (GAYA)',
    'Ghaziabad (GZB)',
    'Gorakhpur Junction (GKP)',
    'Guntur Junction (GNT)',
    'Guwahati (GHY)',
    'Gwalior (GWL)',
    'Haridwar (HW)',
    'Hazrat Nizamuddin (NZM)',
    'Hisar (HSR)',
    'Hosur (HSRA)',
    'Howrah Junction (HWH)',
    'Hubli (UBL)',
    'Hyderabad Deccan (HYB)',
    'Indore Junction (INDB)',
    'Jabalpur (JBP)',
    'Jaipur Junction (JP)',
    'Jaisalmer (JSM)',
    'Jalandhar City (JUC)',
    'Jammu Tawi (JAT)',
    'Jhansi Junction (JHS)',
    'Jodhpur (JU)',
    'Kalka (KLK)',
    'Kannur (CAN)',
    'Kanpur Central (CNB)',
    'Kanyakumari (CAPE)',
    'Karmali (KRMI)',
    'Katihar Junction (KIR)',
    'Katpadi Junction (KPD)',
    'Kharagpur Junction (KGP)',
    'Kochi (COK)',
    'Kollam Junction (QLN)',
    'Kolkata (KOAA)',
    'Kota Junction (KOTA)',
    'Kottayam (KTYM)',
    'Kozhikode (CLT)',
    'Lucknow Charbagh (LKO)',
    'Ludhiana Junction (LDH)',
    'Madurai Junction (MDU)',
    'Mangalore Central (MAQ)',
    'Manmad Junction (MMR)',
    'Margao (MAO)',
    'Mathura Junction (MTJ)',
    'Meerut City (MTC)',
    'Mettupalayam (MTP)',
    'Moradabad (MB)',
    'Mumbai Central (MMCT)',
    'Mysuru Junction (MYS)',
    'Nagpur Junction (NGP)',
    'Nanded (NED)',
    'Nashik Road (NK)',
    'New Delhi (NDLS)',
    'New Jalpaiguri (NJP)',
    'Ooty (UAM)',
    'Palakkad Junction (PGT)',
    'Panvel (PNVL)',
    'Patna Junction (PNBE)',
    'Prayagraj Junction (PRYJ)',
    'Pune Junction (PUNE)',
    'Raipur Junction (R)',
    'Rajahmundry (RJY)',
    'Rajkot Junction (RJT)',
    'Ranchi (RNC)',
    'Rameswaram (RMM)',
    'Ratnagiri (RN)',
    'Salem Junction (SA)',
    'Secunderabad Junction (SC)',
    'Shimla (SML)',
    'Siliguri Junction (SGUJ)',
    'Solapur (SUR)',
    'Surat (ST)',
    'Tatanagar Junction (TATA)',
    'Thanjavur Junction (TJ)',
    'Thrissur (TCR)',
    'Tiruchirappalli Junction (TPJ)',
    'Tirunelveli Junction (TEN)',
    'Tirupati (TPTY)',
    'Thiruvananthapuram Central (TVC)',
    'Udaipur City (UDZ)',
    'Ujjain Junction (UJN)',
    'Vadodara Junction (BRC)',
    'Varanasi Junction (BSB)',
    'Vasco-Da-Gama (VSG)',
    'Vijayawada Junction (BZA)',
    'Villupuram Junction (VM)',
    'Warangal (WL)',
];

const searchSchema = z.object({
  from: z.string().min(1, "Departure location is required."),
  to: z.string().min(1, "Destination is required."),
  date: z.date({ required_error: "A date is required." }),
}).refine((data) => data.from !== data.to, {
  message: "Departure and destination cannot be the same.",
  path: ["to"],
});

type SearchFormValues = z.infer<typeof searchSchema>;

const mockSearchResults: Ticket[] = Array.from({ length: 5 }, (_, i) => {
  const departureTime = add(new Date(), { days: 2, hours: 8 + i * 2 });
  const arrivalTime = add(departureTime, { hours: 16, minutes: 30 });
  return {
    id: `search_tkt_00${i + 1}`,
    userId: "user_456", // A generic user for search results
    trainName: "Shatabdi Express",
    trainNumber: `SH-120${i}`,
    from: "New Delhi (NDLS)",
    to: "Mumbai Central (MMCT)",
    departureTime,
    arrivalTime,
    seat: `C${i+1}-${Math.floor(Math.random() * 50) + 1}`,
    originalPrice: 2250 + i * 250,
    purchaseDate: new Date(),
    isListed: false,
    qrData: `SEARCH_TICKET_${i}`,
  };
});

export default function BookTicketsPage() {
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Ticket[]>([]);
  const router = useRouter();

  const form = useForm<SearchFormValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
        from: undefined,
        to: undefined,
        date: new Date(),
    }
  });

  const onSubmit = (data: SearchFormValues) => {
    setIsSearching(true);
    console.log("Searching for tickets with criteria:", data);
    
    // Simulate API call
    setTimeout(() => {
      // Filter mock data (in real app, this would be an API call)
      const results = mockSearchResults.map(ticket => ({
        ...ticket,
        from: data.from,
        to: data.to,
        departureTime: new Date(new Date(data.date).setHours(ticket.departureTime.getHours(), ticket.departureTime.getMinutes())),
        arrivalTime: new Date(new Date(data.date).setHours(ticket.arrivalTime.getHours(), ticket.arrivalTime.getMinutes())),
      }))
      setSearchResults(results);
      setIsSearching(false);
    }, 1500);
  };

  const handlePurchase = (ticket: Ticket, passengerDetails: PassengerDetailsFormValues) => {
    console.log("Passenger Details:", passengerDetails);
    const params = new URLSearchParams();
    params.set('from', ticket.from);
    params.set('to', ticket.to);
    params.set('price', ticket.originalPrice.toFixed(2));
    params.set('train', `${ticket.trainName} #${ticket.trainNumber}`);
    params.set('departureTime', ticket.departureTime.toISOString());
    params.set('arrivalTime', ticket.arrivalTime.toISOString());
    // In a real app, the backend would assign a seat based on preference.
    // For now, we'll just log the preference and use the pre-assigned mock seat.
    console.log("Seat Preference:", passengerDetails.seatPreference);
    params.set('seat', ticket.seat);
    router.push(`/payment?${params.toString()}`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          Book Your Journey
        </h1>
        <p className="text-muted-foreground mt-2">
          Find and purchase your next train ticket.
        </p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Search for Tickets</CardTitle>
          <CardDescription>
            Select your route and travel date to find available trains.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 items-end">
              <FormField
                control={form.control}
                name="from"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>From</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select departure" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {locations.map((loc) => (
                          <SelectItem key={loc} value={loc}>
                            {loc}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="to"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>To</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select destination" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {locations.map((loc) => (
                          <SelectItem key={loc} value={loc}>
                            {loc}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isSearching} className="w-full md:w-auto lg:col-span-1">
                {isSearching ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Search className="mr-2 h-4 w-4" />
                )}
                Search
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isSearching && (
        <div className="flex justify-center items-center py-20">
            <Loader2 className="h-10 w-10 text-primary animate-spin"/>
        </div>
      )}

      {!isSearching && searchResults.length > 0 && (
        <div>
            <h2 className="text-2xl font-bold font-headline mb-4">Available Tickets</h2>
            <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {searchResults.map(ticket => (
                    <Card key={ticket.id} className="flex flex-col">
                        <CardHeader>
                            <CardTitle className="font-headline text-xl">{ticket.from} to {ticket.to}</CardTitle>
                            <CardDescription className="font-mono text-xs">{ticket.trainName} #{ticket.trainNumber}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-1 space-y-3 text-sm">
                            <div className="flex items-center">
                                <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                                <span>{format(ticket.departureTime, 'h:mm a')} - {format(ticket.arrivalTime, 'h:mm a')}</span>
                            </div>
                            <div className="flex items-center">
                                <TrainFront className="mr-2 h-4 w-4 text-muted-foreground" />
                                <span>Seat: <span className="font-semibold text-primary">{ticket.seat}</span></span>
                            </div>
                             <div className="flex items-center text-lg">
                                <span className="font-semibold text-foreground">₹{ticket.originalPrice.toFixed(2)}</span>
                            </div>
                        </CardContent>
                        <CardFooter>
                           <PassengerDetailsDialog 
                              ticket={ticket} 
                              onConfirm={(details) => handlePurchase(ticket, details)}
                              isMarketplace={false}
                            />
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
      )}

       {!isSearching && searchResults.length === 0 && form.formState.isSubmitted && (
         <div className="flex flex-col items-center justify-center text-center py-20 border-2 border-dashed border-muted rounded-lg">
           <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-ticket-x w-16 h-16 text-muted-foreground mb-4"><path d="M2 9a3 3 0 0 1 0 6v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a3 3 0 0 1 0-6V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="m15.5 14-5-5"/><path d="m9.5 14 5-5"/></svg>
           <h2 className="text-xl font-semibold font-headline">No Tickets Found</h2>
           <p className="text-muted-foreground mt-2">No trains available for the selected route and date. Please try another search.</p>
         </div>
       )}
    </div>
  );
}

    