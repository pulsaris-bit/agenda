import { useState, useEffect } from 'react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval,
  addMonths,
  subMonths,
  isSameMonth,
  isToday,
  isSameDay,
  setHours,
  setMinutes,
  parseISO,
  getHours,
  getMinutes
} from 'date-fns';
import { nl } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Plus, X } from 'lucide-react';
import './Calendar.css';

const Calendar = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [events, setEvents] = useState([
    {
      id: 1,
      title: 'Team vergadering',
      date: setHours(setMinutes(new Date(), 30), 10),
      color: '#4285f4'
    },
    {
      id: 2,
      title: 'Lunch met klant',
      date: setHours(setMinutes(new Date(), 0), 12),
      color: '#34a853'
    },
    {
      id: 3,
      title: 'Project deadline',
      date: setHours(setMinutes(addMonths(new Date(), 1), 0), 17),
      color: '#ea4335'
    }
  ]);
  const [showEventModal, setShowEventModal] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: '', time: '09:00', color: '#4285f4' });

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart, { locale: nl });
  const calendarEnd = endOfWeek(monthEnd, { locale: nl });
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  const handleDateClick = (day) => {
    setSelectedDate(day);
  };

  const handleAddEvent = () => {
    if (newEvent.title.trim()) {
      const [hours, minutes] = newEvent.time.split(':').map(Number);
      const eventDate = setHours(setMinutes(selectedDate, minutes), hours);
      
      setEvents([...events, {
        id: Date.now(),
        title: newEvent.title,
        date: eventDate,
        color: newEvent.color
      }]);
      
      setNewEvent({ title: '', time: '09:00', color: '#4285f4' });
      setShowEventModal(false);
    }
  };

  const getEventsForDay = (day) => {
    return events.filter(event => isSameDay(event.date, day));
  };

  const weekDays = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'];

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <button onClick={prevMonth} className="nav-button">
          <ChevronLeft size={24} />
        </button>
        <h2 className="month-title">
          {format(currentMonth, 'MMMM yyyy', { locale: nl })}
        </h2>
        <button onClick={nextMonth} className="nav-button">
          <ChevronRight size={24} />
        </button>
      </div>

      <div className="calendar-grid">
        <div className="week-days">
          {weekDays.map(day => (
            <div key={day} className="week-day">{day}</div>
          ))}
        </div>

        <div className="calendar-days">
          {calendarDays.map((day, idx) => {
            const dayEvents = getEventsForDay(day);
            return (
              <div
                key={idx}
                className={`calendar-day ${!isSameMonth(day, currentMonth) ? 'other-month' : ''} ${isToday(day) ? 'today' : ''} ${isSameDay(day, selectedDate) ? 'selected' : ''}`}
                onClick={() => handleDateClick(day)}
              >
                <div className="day-number">
                  {format(day, 'd')}
                  {isToday(day) && <span className="today-indicator" />}
                </div>
                <div className="day-events">
                  {dayEvents.slice(0, 3).map(event => (
                    <div 
                      key={event.id} 
                      className="event-dot"
                      style={{ backgroundColor: event.color }}
                      title={`${format(event.date, 'HH:mm')} - ${event.title}`}
                    />
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="more-events">+{dayEvents.length - 3}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="selected-date-panel">
        <div className="panel-header">
          <CalendarIcon size={20} />
          <h3>{format(selectedDate, 'EEEE d MMMM yyyy', { locale: nl })}</h3>
        </div>
        
        <div className="events-list">
          {getEventsForDay(selectedDate).length === 0 ? (
            <p className="no-events">Geen evenementen voor deze dag</p>
          ) : (
            getEventsForDay(selectedDate)
              .sort((a, b) => a.date - b.date)
              .map(event => (
                <div key={event.id} className="event-item" style={{ borderLeftColor: event.color }}>
                  <Clock size={16} className="event-icon" />
                  <div className="event-details">
                    <span className="event-time">{format(event.date, 'HH:mm')}</span>
                    <span className="event-title">{event.title}</span>
                  </div>
                </div>
              ))
          )}
        </div>

        <button 
          className="add-event-button"
          onClick={() => setShowEventModal(true)}
        >
          <Plus size={20} />
          <span>Evenement toevoegen</span>
        </button>
      </div>

      {showEventModal && (
        <div className="modal-overlay" onClick={() => setShowEventModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Nieuw evenement</h3>
              <button onClick={() => setShowEventModal(false)} className="close-button">
                <X size={24} />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Titel</label>
                <input
                  type="text"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  placeholder="Voeg titel toe"
                  autoFocus
                />
              </div>
              
              <div className="form-group">
                <label>Tijd</label>
                <input
                  type="time"
                  value={newEvent.time}
                  onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                />
              </div>
              
              <div className="form-group">
                <label>Kleur</label>
                <div className="color-picker">
                  {['#4285f4', '#34a853', '#ea4335', '#fbbc04', '#9c27b0', '#00bcd4'].map(color => (
                    <button
                      key={color}
                      className={`color-option ${newEvent.color === color ? 'selected' : ''}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setNewEvent({ ...newEvent, color })}
                    />
                  ))}
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                className="cancel-button"
                onClick={() => setShowEventModal(false)}
              >
                Annuleren
              </button>
              <button 
                className="save-button"
                onClick={handleAddEvent}
              >
                Opslaan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
