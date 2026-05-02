export type Student = {
  id: string;
  nisn: string;
  name: string;
  class: string;
  major: string;
  totalPoints: number;
};

export type ViolationCategory = 'Ringan' | 'Sedang' | 'Berat';

export type ViolationType = {
  id: string;
  name: string;
  category: ViolationCategory;
  points: number;
};

export type ViolationRecord = {
  id: string;
  studentId: string;
  violationTypeId: string;
  date: string;
  notes: string;
  reportedBy: string;
};

export type Role = 'Superadmin' | 'GuruPiket' | 'Siswa' | 'OrangTua';

export type User = {
  id: string;
  username: string;
  password?: string;
  role: Role;
  name: string;
  studentId?: string; // Link to student for Siswa and OrangTua roles
};

