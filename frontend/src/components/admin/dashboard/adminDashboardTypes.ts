export type AdminTab =
  | 'overview'
  | 'organizers'
  | 'events'
  | 'attendees'
  | 'plans'
  | 'access'
  | 'activity';

export interface DeleteUserTarget {
  id: string;
  name: string;
  email: string;
  roleLabel: string;
}
