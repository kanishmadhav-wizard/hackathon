
"use server";

import { suggestFairResalePrice } from "@/ai/flows/suggest-fair-resale-price";

export async function getPriceSuggestion(demand: string, originalPrice: number) {
  if (!process.env.GOOGLE_API_KEY) {
    console.error("GOOGLE_API_KEY is not set. The AI suggestion service is disabled.");
    return { 
      success: false, 
      error: "The AI suggestion service is not configured. Please set the GOOGLE_API_KEY environment variable." 
    };
  }

  try {
    const suggestion = await suggestFairResalePrice({
      originalPrice,
      upcomingDemand: demand,
    });
    // Ensure suggested price doesn't exceed original price
    const finalPrice = Math.min(originalPrice, suggestion.suggestedPrice);

    return { success: true, data: {...suggestion, suggestedPrice: finalPrice} };
  } catch (error) {
    console.error("AI suggestion error:", error);
    return { success: false, error: "Failed to get price suggestion from AI." };
  }
}

export async function listTicketForResale(ticketId: string, price: number) {
    console.log(`Listing ticket ${ticketId} for resale at ₹${price}`);
    // In a real app, you would update the ticket's status in Firestore
    // e.g., db.collection('tickets').doc(ticketId).update({ isListed: true, resalePrice: price });
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000)); 

    return { success: true, message: `Ticket has been successfully listed for ₹${price.toFixed(2)}!` };
}

export async function cancelTicket(ticketId: string) {
    console.log(`Canceling ticket ${ticketId}`);
    // In a real app, you would update the ticket's status in Firestore to 'canceled'
    // and trigger a refund process.
    // e.g., db.collection('tickets').doc(ticketId).update({ status: 'canceled' });

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    return { success: true, message: "Ticket has been canceled." };
}
