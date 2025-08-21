import React, { useState, useEffect } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameDay,
  isSameMonth,
  addMonths,
  subMonths,
  isToday,
} from "date-fns";
import { ChevronLeft, ChevronRight, AlertCircle } from "lucide-react";
import { CalendarEvent, CalendarDay } from "@shared/calendar";
import { Button } from "./ui/button";
import EventModal from "./EventModal";

const Calendar: React.FC = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(
    null,
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // Load events from JSON file
    fetch("/events.json")
      .then((response) => response.json())
      .then((data) => setEvents(data))
      .catch((error) => console.error("Error loading events:", error));
  }, []);

  const nextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const prevMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedEvent(null);
  };

  // Check for event conflicts (same date and overlapping times)
  const hasConflicts = (events: CalendarEvent[]): boolean => {
    for (let i = 0; i < events.length; i++) {
      for (let j = i + 1; j < events.length; j++) {
        const event1 = events[i];
        const event2 = events[j];

        // Convert time strings to minutes for comparison
        const getMinutes = (time: string) => {
          const [hours, minutes] = time.split(":").map(Number);
          return hours * 60 + minutes;
        };

        const start1 = getMinutes(event1.startTime);
        const end1 = getMinutes(event1.endTime);
        const start2 = getMinutes(event2.startTime);
        const end2 = getMinutes(event2.endTime);

        // Check if times overlap
        if (start1 < end2 && end1 > start2) {
          return true;
        }
      }
    }
    return false;
  };

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const dateFormat = "d";
  const rows = [];

  let days = [];
  let day = startDate;
  let formattedDate = "";

  // Generate calendar days
  while (day <= endDate) {
    for (let i = 0; i < 7; i++) {
      formattedDate = format(day, dateFormat);
      const cloneDay = day;
      const dayEvents = events.filter((event) => {
        const eventDate = new Date(event.date);
        return isSameDay(eventDate, cloneDay);
      });

      const calendarDay: CalendarDay = {
        date: cloneDay,
        isCurrentMonth: isSameMonth(day, monthStart),
        isToday: isToday(day),
        events: dayEvents,
      };

      days.push(
        <CalendarCell
          key={day.toString()}
          day={calendarDay}
          formattedDate={formattedDate}
          onEventClick={handleEventClick}
          hasConflicts={hasConflicts(dayEvents)}
        />,
      );
      day = addDays(day, 1);
    }
    rows.push(
      <div className="grid grid-cols-7 gap-0" key={day.toString()}>
        {days}
      </div>,
    );
    days = [];
  }

  return (
    <div className="w-full max-w-6xl mx-auto bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
      {/* Calendar Header */}
      <div className="flex items-center justify-between p-6 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white">
        <Button
          variant="ghost"
          size="icon"
          onClick={prevMonth}
          className="text-white hover:bg-white/20 transition-colors duration-200"
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>

        <h2 className="text-3xl font-bold tracking-wide">
          {format(currentMonth, "MMMM yyyy")}
        </h2>

        <Button
          variant="ghost"
          size="icon"
          onClick={nextMonth}
          className="text-white hover:bg-white/20 transition-colors duration-200"
        >
          <ChevronRight className="h-6 w-6" />
        </Button>
      </div>

      {/* Days of Week Header */}
      <div className="grid grid-cols-7 gap-0 bg-gradient-to-r from-gray-50 to-gray-100">
        {[
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ].map((day, index) => (
          <div
            key={day}
            className="p-4 text-center font-semibold text-gray-700 border-r border-gray-200 last:border-r-0"
          >
            <span className="hidden sm:inline">{day}</span>
            <span className="sm:hidden">{day.slice(0, 3)}</span>
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="bg-white">{rows}</div>

      <EventModal
        event={selectedEvent}
        isOpen={isModalOpen}
        onClose={handleModalClose}
      />
    </div>
  );
};

interface CalendarCellProps {
  day: CalendarDay;
  formattedDate: string;
  onEventClick: (event: CalendarEvent) => void;
  hasConflicts: boolean;
}

const CalendarCell: React.FC<CalendarCellProps> = ({
  day,
  formattedDate,
  onEventClick,
  hasConflicts,
}) => {
  const { date, isCurrentMonth, isToday, events } = day;

  return (
    <div
      className={`min-h-[120px] sm:min-h-[140px] p-2 sm:p-3 border-r border-b border-gray-200 last:border-r-0 transition-colors duration-150 hover:bg-gray-50 ${
        !isCurrentMonth ? "bg-gray-50 text-gray-400" : "bg-white"
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div
          className={`text-sm font-medium transition-all duration-200 ${
            isToday
              ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white w-7 h-7 rounded-full flex items-center justify-center shadow-md transform scale-105"
              : "hover:text-blue-600"
          }`}
        >
          {formattedDate}
        </div>

        {hasConflicts && (
          <AlertCircle
            className="h-4 w-4 text-red-500 animate-pulse"
            title="Event conflicts detected"
          />
        )}
      </div>

      <div className="space-y-1">
        {events.slice(0, 3).map((event, index) => (
          <EventItem
            key={event.id}
            event={event}
            onClick={() => onEventClick(event)}
          />
        ))}
        {events.length > 3 && (
          <div className="text-xs text-gray-500 font-medium bg-gray-100 rounded px-2 py-1 text-center">
            +{events.length - 3} more
          </div>
        )}
      </div>
    </div>
  );
};

interface EventItemProps {
  event: CalendarEvent;
  onClick: () => void;
}

const EventItem: React.FC<EventItemProps> = ({ event, onClick }) => {
  return (
    <div
      className="text-xs p-2 rounded-md text-white font-medium truncate cursor-pointer hover:scale-105 hover:shadow-md transition-all duration-200 border border-white/20"
      style={{ backgroundColor: event.color }}
      title={`${event.title} (${event.startTime} - ${event.endTime})`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <span className="truncate">{event.title}</span>
        <span className="text-white/80 text-xs ml-1 hidden sm:inline">
          {event.startTime}
        </span>
      </div>
    </div>
  );
};

export default Calendar;
