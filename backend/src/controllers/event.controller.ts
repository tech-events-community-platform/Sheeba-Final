import { eventCrudHandlers } from './event/crud.controller';
import { eventRegistrationHandlers } from './event/registration.controller';

export class EventController {
  static createEvent = eventCrudHandlers.createEvent;
  static getEvents = eventCrudHandlers.getEvents;
  static getEventById = eventCrudHandlers.getEventById;
  static getEventByShareToken = eventCrudHandlers.getEventByShareToken;
  static updateEvent = eventCrudHandlers.updateEvent;
  static deleteEvent = eventCrudHandlers.deleteEvent;

  static registerForEvent = eventRegistrationHandlers.registerForEvent;
  static getEventRoster = eventRegistrationHandlers.getEventRoster;
  static lookupAttendee = eventRegistrationHandlers.lookupAttendee;
  static removeAttendee = eventRegistrationHandlers.removeAttendee;
  static approveRegistration = eventRegistrationHandlers.approveRegistration;
  static rejectRegistration = eventRegistrationHandlers.rejectRegistration;
  static bulkApproveRegistrations = eventRegistrationHandlers.bulkApproveRegistrations;
}
