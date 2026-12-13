export type AppointmentStatus = "pending" | "confirmed" | "rejected";

export type AppointmentStatusFilter = "all" | AppointmentStatus;

export interface Appointment {
  id: string;
  date: string;
  active: boolean;
  accepted: boolean;
  name: string;
  lastname: string;
  phoneNumber: string;
  staff?: {
    id: string;
    name: string;
    lastname?: string;
  } | null;
  establishment: {
    id: string;
    name: string;
    address?: string;
  };
}
