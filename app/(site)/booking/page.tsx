import type { Metadata } from "next";
import { Suspense } from "react";
import BookingView from "@/components/booking/BookingView";
import { EVENT } from "@/lib/event-config";

export const metadata: Metadata = {
  title: "Book Tickets",
  description:
    `Reserve your General Entry pass for ZANTA NIGHT — Food Festival & DJ Party. ${EVENT.ticket.priceLabel} per ticket.`,
};

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full px-8 pt-28 pb-12 sm:px-14 sm:py-16 lg:px-20">
          <div className="skeleton h-96 w-full" />
        </div>
      }
    >
      <BookingView />
    </Suspense>
  );
}
