
import type { User, Ticket } from "@/types";
import { add } from "date-fns";

export const mockUser: User = {
  id: "user_123",
  name: "Alex Doe",
  email: "alex.doe@example.com",
  walletAddress: "0xAbCd...1234",
};

// Use a fixed UTC date string to avoid hydration mismatch from different timezones.
const baseDate = new Date('2024-07-01T00:00:00Z');

export const mockTickets: Ticket[] = [];
