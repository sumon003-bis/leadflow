import React, { useState, useEffect } from "react";
import { 
  Calendar, 
  Plus, 
  Trash2, 
  Clock, 
  MapPin, 
  Users, 
  Check, 
  Loader2, 
  ExternalLink, 
  CalendarCheck, 
  Sparkles,
  Link,
  ChevronRight,
  Info
} from "lucide-react";
import { Lead } from "../types";

interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: string;
  end: string;
  htmlLink?: string;
  attendees?: Array<{ email: string; responseStatus?: string }>;
  isReal?: boolean;
}

interface CalendarViewProps {
  leads: Lead[];
  onLeadStatusChange?: () => void;
}

export default function CalendarView({ leads, onLeadStatusChange }: CalendarViewProps) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Booking states
  const [isBooking, setIsBooking] = useState(false);
  const [bookingSummary, setBookingSummary] = useState("");
  const [bookingDescription, setBookingDescription] = useState("");
  const [bookingStart, setBookingStart] = useState("");
  const [bookingEnd, setBookingEnd] = useState("");
  const [bookingLocation, setBookingLocation] = useState("Google Meet Video Sync");
  const [selectedLeadId, setSelectedLeadId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch calendar events
  const fetchEvents = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/calendar/events");
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      } else {
        const data = await res.json();
        setError(data.error || "Could not retrieve calendar items.");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while loading calendar events.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Sync Booking Title and Attendee from selected Lead option
  useEffect(() => {
    if (selectedLeadId) {
      const lead = leads.find(l => l.id === selectedLeadId);
      if (lead) {
        setBookingSummary(`Outreach Sync: ${lead.name} (${lead.company})`);
        setBookingDescription(`CRM synchronized meeting slot to review business opportunities for ${lead.company} in the ${lead.industry} industry.\n\nLead Notes: ${lead.notes || "None"}`);
      }
    }
  }, [selectedLeadId, leads]);

  // Handle Event deletion/removal with mandatory validation
  const handleDeleteEvent = async (eventId: string, summary: string) => {
    const isConfirmed = window.confirm(
      `Are you sure you want to delete the calendar event "${summary}"? This action modifies your primary Google Calendar container.`
    );
    if (!isConfirmed) return;

    try {
      const res = await fetch(`/api/calendar/events/${eventId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        alert("Calendar event removed successfully!");
        fetchEvents();
      } else {
        const data = await res.json();
        alert(data.error || "Deletion failed.");
      }
    } catch (err: any) {
      alert("Error deleting meeting slot: " + err.message);
    }
  };

  // Submit new Calendar Event
  const handleBookMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingSummary || !bookingStart || !bookingEnd) {
      alert("Please provide a summary, start date-time, and end date-time.");
      return;
    }

    setIsSubmitting(true);
    try {
      const attendeeLead = leads.find(l => l.id === selectedLeadId);
      const res = await fetch("/api/calendar/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          summary: bookingSummary,
          description: bookingDescription,
          start: bookingStart,
          end: bookingEnd,
          location: bookingLocation,
          attendeeEmail: attendeeLead?.email || "",
          leadId: selectedLeadId || null
        })
      });

      if (res.ok) {
        const data = await res.json();
        alert(data.message || "Calendar event booked successfully!");
        setBookingSummary("");
        setBookingDescription("");
        setBookingStart("");
        setBookingEnd("");
        setBookingLocation("Google Meet Video Sync");
        setSelectedLeadId("");
        setIsBooking(false);
        fetchEvents();
        if (onLeadStatusChange) {
          onLeadStatusChange();
        }
      } else {
        const data = await res.json();
        alert(data.error || "Failed booking meeting.");
      }
    } catch (err: any) {
      alert(err.message || "An exception occurred while scheduled event.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format date helper
  const formatEventDate = (isoString: string) => {
    if (!isoString) return "";
    const d = new Date(isoString);
    return d.toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    });
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#FAF6F2]">
      {/* Upper header line */}
      <div className="sticky top-0 z-10 bg-[#FAF6F2]/80 backdrop-blur-md border-b border-[#FAF6F2] p-6 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF6B35] block">Workspace Scheduler</span>
          <h1 className="text-xl font-bold tracking-tight text-[#1E1007] mt-0.5">Google Calendar Sync</h1>
        </div>

        <button
          onClick={() => setIsBooking(!isBooking)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#FF6B35] hover:bg-[#FF6B35]/95 text-white font-semibold text-xs rounded-xl shadow-sm transition-all"
        >
          {isBooking ? "View Event List" : <><Plus size={14} /><span>Schedule Intro Call</span></>}
        </button>
      </div>

      <div className="p-6 max-w-6xl mx-auto w-full flex flex-col gap-6">
        
        {/* Helper info note */}
        <div className="bg-orange-50 border border-[#E7D6C8] rounded-2xl p-4 flex gap-3 text-xs text-[#5D4636]">
          <Info size={16} className="text-[#FF6B35] flex-shrink-0 mt-0.5" />
          <div className="flex flex-col gap-1">
            <span className="font-bold text-[#1E1007]">Workspace Integration Info</span>
            <p>Your calendar client matches lead accounts dynamically. Scheduling an Intro Call with a lead automatically labels their CRM CRM stage to <span className="bg-[#FF6B35]/11 font-semibold text-[#FF6B35] px-1.5 py-0.5 rounded">Meeting Booked</span> and assigns a fresh engagement record.</p>
          </div>
        </div>

        {isBooking ? (
          /* Book meeting event form */
          <div id="booking-form-card" className="bg-white border border-[#E7D6C8] rounded-2xl p-6 shadow-sm flex flex-col gap-6 animate-fadeIn">
            <div>
              <h2 className="text-sm font-bold text-[#1E1007] flex items-center gap-2">
                <CalendarCheck size={16} className="text-[#FF6B35]" /> Create Google Calendar Intro Event
              </h2>
              <p className="text-[11px] text-[#7A6B5F] mt-0.5">Fills primary calendar resource and sync back into CRM Leads records</p>
            </div>

            <form onSubmit={handleBookMeeting} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F]">Attach CRM Lead Profile</label>
                <select
                  value={selectedLeadId}
                  onChange={(e) => setSelectedLeadId(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF6B35] text-[#1E1007]"
                >
                  <option value="">-- Or enter custom title details directly --</option>
                  {leads.map(lead => (
                    <option key={lead.id} value={lead.id}>
                      {lead.name} ({lead.company}) - {lead.email}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F]">Event Subject Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Discovery call with Alice"
                  value={bookingSummary}
                  onChange={(e) => setBookingSummary(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF6B35]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F]">Meeting Location</label>
                <input
                  type="text"
                  placeholder="Google Meet or phone number"
                  value={bookingLocation}
                  onChange={(e) => setBookingLocation(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF6B35]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F]">Attendee Email</label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={leads.find(l => l.id === selectedLeadId)?.email || ""}
                  disabled
                  className="px-3 py-2 text-xs bg-neutral-100 border border-[#E7D6C8] rounded-xl cursor-not-allowed text-[#7A6B5F]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F]">Start Time</label>
                <input
                  type="datetime-local"
                  required
                  value={bookingStart}
                  onChange={(e) => setBookingStart(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF6B35]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F]">End Time</label>
                <input
                  type="datetime-local"
                  required
                  value={bookingEnd}
                  onChange={(e) => setBookingEnd(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF6B35]"
                />
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B5F]">Meeting Description Outline</label>
                <textarea
                  rows={4}
                  placeholder="Provide meeting agenda or notes"
                  value={bookingDescription}
                  onChange={(e) => setBookingDescription(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#FAF6F2] border border-[#E7D6C8] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF6B35] resize-none"
                />
              </div>

              <div className="md:col-span-2 flex justify-end gap-3 mt-2 border-t border-[#FAF6F2] pt-4">
                <button
                  type="button"
                  onClick={() => setIsBooking(false)}
                  className="px-4 py-2 border border-[#E7D6C8] bg-white text-[#1E1007] text-xs font-semibold rounded-xl hover:bg-[#FAF6F2]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-[#FF6B35] text-white hover:bg-[#FF6B35]/90 text-xs font-bold rounded-xl shadow flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 size={13} className="animate-spin text-white" /> : <CalendarCheck size={13} />}
                  <span>Book Event on Google Calendar</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Events list dashboard view */
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#1E1007] flex items-center gap-1.5">
                <Calendar size={15} className="text-[#FF6B35]" /> Upcoming Scheduled Outreach Events ({events.length})
              </h2>

              <button 
                onClick={fetchEvents}
                className="text-[11px] font-bold text-[#FF6B35] hover:underline"
              >
                Refresh Timeslots
              </button>
            </div>

            {isLoading ? (
              <div className="py-12 bg-white border border-[#E7D6C8] rounded-2xl flex flex-col items-center justify-center gap-3">
                <Loader2 size={24} className="animate-spin text-[#FF6B35]" />
                <span className="text-[11px] text-[#7A6B5F]">Reading calendar synchronization slot files...</span>
              </div>
            ) : error ? (
              <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-xs">
                {error}
              </div>
            ) : events.length === 0 ? (
              <div className="py-12 bg-white border border-[#E7D6C8] rounded-2xl flex flex-col items-center justify-center text-center p-6">
                <Calendar size={36} className="text-[#FAF6F2] mb-3" />
                <h3 className="text-xs font-bold text-[#1E1007]">No upcoming events listed</h3>
                <p className="text-[10px] text-[#7A6B5F] mt-1 max-w-sm">No discovery slots or intro calls scheduled. Initiate a call with a dynamic lead to auto-generate google calendar items instantly.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {events.map((event) => (
                  <div 
                    key={event.id}
                    className="p-5 bg-white border border-[#E7D6C8] hover:border-[#FF6B35]/40 rounded-2xl shadow-sm hover:shadow transition-all flex flex-col justify-between gap-4 relative overflow-hidden"
                  >
                    {!event.isReal && (
                      <div className="absolute top-0 right-0 bg-[#1E1007] text-[#E7D6C8] text-[8px] font-bold px-2 py-0.5 rounded-bl-lg">
                        SANDBOX PREVIEW
                      </div>
                    )}
                    {event.isReal && (
                      <div className="absolute top-0 right-0 bg-green-600 text-white text-[8px] font-bold px-2 py-0.5 rounded-bl-lg flex items-center gap-0.5">
                        <Check size={8} /> LIVE SYNCED
                      </div>
                    )}

                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-bold text-[#1E1007] line-clamp-1 pr-10">{event.summary || "Discovery Intro Meeting"}</span>
                      
                      <div className="flex flex-col gap-1.5 text-[11px] text-[#7A6B5F] mt-1">
                        <div className="flex items-center gap-1.5">
                          <Clock size={12} className="text-[#FF6B35]" />
                          <span>{formatEventDate(event.start)} - {new Date(event.end).toLocaleTimeString([], {hour: "2-digit", minute:"2-digit"})}</span>
                        </div>
                        {event.location && (
                          <div className="flex items-center gap-1.5">
                            <MapPin size={12} className="text-[#FF6B35]" />
                            <span className="truncate">{event.location}</span>
                          </div>
                        )}
                        {event.description && (
                          <p className="text-[10px] bg-[#FAF6F2] p-2 rounded-xl text-[#5D4636] mt-2 line-clamp-2 italic">
                            "{event.description}"
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="border-t border-[#FAF6F2] pt-3 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Users size={12} className="text-gray-400" />
                        <span className="text-[10px] font-medium text-gray-500">
                          {event.attendees && event.attendees.length > 0 
                            ? `${event.attendees.length} attendee(s)` 
                            : "No guest attendees"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {event.htmlLink && (
                          <a 
                            href={event.htmlLink}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 hover:bg-neutral-150 text-gray-400 hover:text-[#FF6B35] rounded-xl transition-colors"
                            title="Open Google Calendar Event"
                          >
                            <ExternalLink size={13} />
                          </a>
                        )}
                        <button
                          onClick={() => handleDeleteEvent(event.id, event.summary)}
                          className="p-1.5 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-xl transition-colors"
                          title="Remove Event"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
