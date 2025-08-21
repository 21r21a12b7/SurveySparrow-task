import React from "react";
import { CalendarEvent } from "@shared/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Clock, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";

interface EventModalProps {
  event: CalendarEvent | null;
  isOpen: boolean;
  onClose: () => void;
}

const EventModal: React.FC<EventModalProps> = ({ event, isOpen, onClose }) => {
  if (!event) return null;

  const eventDate = new Date(event.date);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: event.color }}
            />
            {event.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-3 text-gray-600">
            <CalendarIcon className="h-4 w-4" />
            <span>{format(eventDate, "EEEE, MMMM d, yyyy")}</span>
          </div>

          <div className="flex items-center gap-3 text-gray-600">
            <Clock className="h-4 w-4" />
            <span>
              {event.startTime} - {event.endTime}
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EventModal;
