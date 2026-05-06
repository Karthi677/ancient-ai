import React, { useState } from 'react';
export type HistoricalEvent = any;
import { AncientScrollIcon } from './Icons';

interface TimelineProps {
  events: HistoricalEvent[];
  manuscriptDate: string;
}

export const Timeline: React.FC<TimelineProps> = ({ events, manuscriptDate }) => {
  const [selectedEventIndex, setSelectedEventIndex] = useState<number | null>(null);

  const handleEventClick = (index: number) => {
    setSelectedEventIndex(selectedEventIndex === index ? null : index);
  };

  // Combine manuscript event with historical events and sort them
  const allEvents = [
    ...events.map(e => ({ ...e, isManuscript: false })),
    { date: manuscriptDate, title: 'Manuscript Creation (Est.)', description: `The estimated period of this manuscript's creation.`, isManuscript: true }
  ];
  
  // A simple sort function (this is imperfect for "c. 12th Century" but good enough for most cases)
  const sortedEvents = allEvents.sort((a, b) => {
      const yearA = parseInt(a.date.replace(/[^0-9]/g, ''));
      const yearB = parseInt(b.date.replace(/[^0-9]/g, ''));
      if (isNaN(yearA) || isNaN(yearB)) return 0;
      return yearA - yearB;
  });

  return (
    <div className="w-full">
      {/* Timeline for medium screens and up */}
      <div className="hidden md:block relative px-4">
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-stone-300 dark:bg-zinc-600" />
        <div className="relative flex justify-between">
          {sortedEvents.map((event, index) => (
            <div key={index} className="flex flex-col items-center group">
              <div className={`text-center transition-transform duration-200 ${index % 2 === 0 ? 'transform -translate-y-8' : 'transform translate-y-8'}`}>
                 <button
                  onClick={() => handleEventClick(index)}
                  className={`relative flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all duration-300
                    ${event.isManuscript ? 'bg-amber-500 border-amber-600 dark:bg-amber-400 dark:border-amber-500 scale-125 shadow-lg' : 'bg-white dark:bg-zinc-700 border-stone-300 dark:border-zinc-500 group-hover:border-amber-500 dark:group-hover:border-amber-400'}
                    ${selectedEventIndex === index ? 'border-amber-500 dark:border-amber-400' : ''}
                  `}
                  aria-label={`View details for ${event.title}`}
                >
                  {event.isManuscript ? (
                    <AncientScrollIcon className="w-5 h-5 text-white dark:text-zinc-800" />
                  ) : (
                    <div className="w-3 h-3 bg-stone-400 dark:bg-zinc-400 rounded-full group-hover:bg-amber-500 dark:group-hover:bg-amber-400 transition-colors" />
                  )}
                </button>
                 <div className={`mt-2 text-xs font-semibold ${event.isManuscript ? 'text-amber-600 dark:text-amber-400' : 'text-stone-600 dark:text-stone-300'}`}>{event.date}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
       {/* Details view for medium screens and up */}
       <div className="hidden md:block mt-8 min-h-[6rem] p-4 bg-stone-100 dark:bg-zinc-800 rounded-lg transition-all duration-300">
        {selectedEventIndex !== null ? (
            <div className="fade-in">
              <p className="font-bold text-stone-800 dark:text-stone-100">{sortedEvents[selectedEventIndex].title}</p>
              <p className="text-sm text-stone-600 dark:text-stone-300 mt-1">{sortedEvents[selectedEventIndex].description}</p>
            </div>
        ) : (
             <p className="text-center text-stone-500 dark:text-stone-400">Click on an event in the timeline to see details.</p>
        )}
       </div>

      {/* Vertical Timeline for small screens */}
      <div className="md:hidden space-y-6">
        {sortedEvents.map((event, index) => (
          <div key={index} className="relative pl-8">
             <div className="absolute top-1 left-0 h-full w-0.5 bg-stone-300 dark:bg-zinc-600"></div>
             <button
              onClick={() => handleEventClick(index)}
              className={`absolute top-1 -left-4 flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all duration-300
                ${event.isManuscript ? 'bg-amber-500 border-amber-600 dark:bg-amber-400 dark:border-amber-500 shadow-lg' : 'bg-white dark:bg-zinc-700 border-stone-300 dark:border-zinc-500'}
              `}
              aria-label={`View details for ${event.title}`}
            >
              {event.isManuscript ? (
                <AncientScrollIcon className="w-5 h-5 text-white dark:text-zinc-800" />
              ) : (
                <div className="w-3 h-3 bg-stone-400 dark:bg-zinc-400 rounded-full" />
              )}
            </button>
            <div className="pl-4">
              <p className={`font-semibold ${event.isManuscript ? 'text-amber-600 dark:text-amber-400' : 'text-stone-800 dark:text-stone-100'}`}>{event.title}</p>
              <p className="text-sm text-stone-500 dark:text-stone-400">{event.date}</p>
              {selectedEventIndex === index && (
                <p className="text-sm mt-2 text-stone-600 dark:text-stone-300 fade-in">{event.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
