import { formatEvent } from './event/eventFormatter';
import { getEvents, getEventById } from './event/eventQueries.service';
import { createEvent } from './event/eventCreate.service';
import { updateEvent, deleteEvent } from './event/eventUpdate.service';
import { registerForEvent } from './event/eventRegister.service';
import { getEventRoster, removeAttendeeFromEvent } from './event/eventRoster.service';
import {
  approveAttendeeRegistration,
  rejectAttendeeRegistration,
  bulkApproveRegistrations,
} from './event/registrationApproval.service';

export class EventService {
  static formatEvent = formatEvent;
  static createEvent = createEvent;
  static getEvents = getEvents;
  static getEventById = getEventById;
  static updateEvent = updateEvent;
  static deleteEvent = deleteEvent;
  static registerForEvent = registerForEvent;
  static getEventRoster = getEventRoster;
  static approveAttendeeRegistration = approveAttendeeRegistration;
  static rejectAttendeeRegistration = rejectAttendeeRegistration;
  static bulkApproveRegistrations = bulkApproveRegistrations;
  static removeAttendeeFromEvent = removeAttendeeFromEvent;
}
