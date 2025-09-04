
"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { WandSparkles, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

import type { Ticket } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getPriceSuggestion, listTicketForResale } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";
import { mockTickets } from "@/lib/data";

interface ResaleTicketDialogProps {
  ticket: Ticket;
  children: ReactNode;
}

const formSchema = z.object({
  demand: z.string().min(10, { message: "Please describe the demand in at least 10 characters." }),
  price: z.coerce.number().positive({ message: "Price must be a positive number." }),
});

export function ResaleTicketDialog({ ticket, children }: ResaleTicketDialogProps) {
  const [open, setOpen] = useState(false);
  const [suggestion, setSuggestion] = useState<{ suggestedPrice: number; reasoning: string } | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      demand: "",
      price: ticket.originalPrice,
    },
  });

  const handleSuggestPrice = async () => {
    const demand = form.getValues("demand");
    if (!demand || demand.length < 10) {
      form.setError("demand", { type: "manual", message: "Please describe the demand in at least 10 characters." });
      return;
    }
    
    setIsSuggesting(true);
    setSuggestion(null);

    const useMock = process.env.NEXT_PUBLIC_USE_MOCK_AI === 'true' || !process.env.NEXT_PUBLIC_GOOGLE_API_KEY;

    if (useMock) {
        console.log("Using mock price suggestion.");
        await new Promise(resolve => setTimeout(resolve, 1000));
        const suggested = ticket.originalPrice * (0.8 + Math.random() * 0.4);
        const mockData = {
            suggestedPrice: Math.min(ticket.originalPrice, parseFloat(suggested.toFixed(2))),
            reasoning: "This is a mock suggestion. The price is based on simulated demand.",
        };
        setSuggestion(mockData);
        form.setValue("price", mockData.suggestedPrice);
    } else {
        const result = await getPriceSuggestion(demand, ticket.originalPrice);
        if (result.success && result.data) {
          setSuggestion(result.data);
          form.setValue("price", result.data.suggestedPrice);
        } else {
          toast({
            variant: "destructive",
            title: "Suggestion Failed",
            description: result.error || "Could not fetch a price suggestion.",
          });
        }
    }
    
    setIsSuggesting(false);
  };
  
  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (values.price > ticket.originalPrice) {
      form.setError("price", {
        type: "manual",
        message: `Price cannot be higher than the original price of ₹${ticket.originalPrice.toFixed(2)}.`,
      });
      return;
    }
    
    setIsSubmitting(true);
    const result = await listTicketForResale(ticket.id, values.price);

    if (result.success) {
      // Client-side state update for mock data
      const purchasedTickets: Ticket[] = JSON.parse(localStorage.getItem('purchasedTickets') || '[]');
      const updatedPurchasedTickets = purchasedTickets.map(t => 
        t.id === ticket.id ? { ...t, isListed: true, resalePrice: values.price } : t
      );
      localStorage.setItem('purchasedTickets', JSON.stringify(updatedPurchasedTickets));
      
      const mockTicketIndex = mockTickets.findIndex(t => t.id === ticket.id);
      if (mockTicketIndex > -1) {
          mockTickets[mockTicketIndex].isListed = true;
          mockTickets[mockTicketIndex].resalePrice = values.price;
      }
      
      setIsSubmitting(false);

      toast({
        title: "Success!",
        description: result.message,
      });
      setOpen(false);

      // Force a reload to reflect the changes in My Tickets page
      window.location.reload();

    } else {
      setIsSubmitting(false);
      toast({
        variant: "destructive",
        title: "Listing Failed",
        description: result.message || "There was an error listing your ticket.",
      });
    }
  }


  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-headline">List Ticket for Resale</DialogTitle>
          <DialogDescription>
            Set a resale price for your ticket. The price cannot exceed the original price of ₹{ticket.originalPrice.toFixed(2)}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="demand"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Upcoming Demand</FormLabel>
                        <FormControl>
                            <Textarea placeholder="e.g., 'Major festival in town', 'Holiday season rush', 'Weekday off-peak'" {...field} />
                        </FormControl>
                        <FormDescription>
                            Describe factors affecting demand for this trip.
                        </FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="button" variant="outline" size="sm" onClick={handleSuggestPrice} disabled={isSuggesting}>
                    {isSuggesting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <WandSparkles className="mr-2 h-4 w-4" />
                    )}
                    Suggest Fair Price with AI
                </Button>
                {suggestion && (
                    <Alert>
                        <WandSparkles className="h-4 w-4" />
                        <AlertTitle>AI Price Suggestion</AlertTitle>
                        <AlertDescription>
                            <p className="font-bold text-lg text-primary">₹{suggestion.suggestedPrice.toFixed(2)}</p>
                            <p className="text-xs">{suggestion.reasoning}</p>
                        </AlertDescription>
                    </Alert>
                )}
                <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Your Resale Price</FormLabel>
                        <FormControl>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                                <Input type="number" step="0.01" placeholder="0.00" className="pl-8" {...field} />
                            </div>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />

                <DialogFooter>
                    <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        List Ticket
                    </Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
