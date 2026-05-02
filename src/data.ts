import { Student, ViolationType, ViolationRecord } from './types';

export const INITIAL_STUDENTS: Student[] = [
  { id: '1', nisn: '0011223344', name: 'Andi Saputra', class: 'X', major: 'TKJ', totalPoints: 0 },
  { id: '2', nisn: '0022334455', name: 'Budi Raharjo', class: 'X', major: 'RPL', totalPoints: 15 },
  { id: '3', nisn: '0033445566', name: 'Citra Kirana', class: 'XI', major: 'Multimedia', totalPoints: 5 },
  { id: '4', nisn: '0044556677', name: 'Dewi Sartika', class: 'XI', major: 'TKJ', totalPoints: 0 },
  { id: '5', nisn: '0055667788', name: 'Eka Wijaya', class: 'XII', major: 'RPL', totalPoints: 60 },
  { id: '6', nisn: '0066778899', name: 'Fajar Nugraha', class: 'XII', major: 'Multimedia', totalPoints: 20 },
  { id: '7', nisn: '0077889900', name: 'Gita Syahputri', class: 'XII', major: 'TKJ', totalPoints: 80 },
  { id: '8', nisn: '0088990011', name: 'Hadi Kusuma', class: 'X', major: 'RPL', totalPoints: 105 },
];

export const INITIAL_VIOLATION_TYPES: ViolationType[] = [
  { id: '1', name: 'Terlambat masuk sekolah', category: 'Ringan', points: 5 },
  { id: '2', name: 'Atribut seragam tidak lengkap', category: 'Ringan', points: 5 },
  { id: '3', name: 'Membuang sampah sembarangan', category: 'Ringan', points: 5 },
  { id: '4', name: 'Bolos sekolah', category: 'Sedang', points: 15 },
  { id: '5', name: 'Merokok di area sekolah', category: 'Berat', points: 50 },
  { id: '6', name: 'Berkelahi / Tawuran', category: 'Berat', points: 75 },
  { id: '7', name: 'Tindak kriminal / Narkoba', category: 'Berat', points: 100 },
];

export const INITIAL_RECORDS: ViolationRecord[] = [
  {
    id: 'rec1',
    studentId: '2',
    violationTypeId: '4',
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    notes: 'Terlihat di warung saat jam pelajaran',
    reportedBy: 'Pak Guru Budi',
  },
  {
    id: 'rec2',
    studentId: '5',
    violationTypeId: '5',
    date: new Date(Date.now() - 86400000 * 5).toISOString(),
    notes: 'Tertangkap di toilet belakang',
    reportedBy: 'Tim Tatib',
  },
  {
    id: 'rec3',
    studentId: '5',
    violationTypeId: '1',
    date: new Date(Date.now() - 86400000 * 10).toISOString(),
    notes: 'Terlambat 15 menit',
    reportedBy: 'Satpam',
  },
  {
    id: 'rec4',
    studentId: '5',
    violationTypeId: '2',
    date: new Date(Date.now() - 86400000 * 10).toISOString(),
    notes: 'Tidak pakai dasi',
    reportedBy: 'Bu Guru Siti',
  },
  {
    id: 'rec5',
    studentId: '3',
    violationTypeId: '1',
    date: new Date(Date.now() - 86400000 * 1).toISOString(),
    notes: 'Terlambat 5 menit',
    reportedBy: 'Guru Piket',
  },
  {
    id: 'rec6',
    studentId: '6',
    violationTypeId: '4',
    date: new Date(Date.now() - 86400000 * 4).toISOString(),
    notes: 'Tidak ada di kelas saat jam ke 4',
    reportedBy: 'Wali Kelas',
  },
  {
    id: 'rec7',
    studentId: '6',
    violationTypeId: '2',
    date: new Date(Date.now() - 86400000 * 8).toISOString(),
    notes: 'Badge OSIS tidak ada',
    reportedBy: 'Pak Guru Budi',
  },
  {
    id: 'rec8',
    studentId: '7',
    violationTypeId: '6',
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    notes: 'Terlibat perkelahian di kantin',
    reportedBy: 'Tim Tatib',
  },
  {
    id: 'rec9',
    studentId: '7',
    violationTypeId: '1',
    date: new Date(Date.now() - 86400000 * 3).toISOString(),
    notes: 'Terlambat masuk sekolah',
    reportedBy: 'Guru Piket',
  },
  {
    id: 'rec10',
    studentId: '8',
    violationTypeId: '7',
    date: new Date(Date.now() - 86400000 * 1).toISOString(),
    notes: 'Membawa barang terlarang ke sekolah',
    reportedBy: 'Kepala Sekolah',
  },
  {
    id: 'rec11',
    studentId: '8',
    violationTypeId: '1',
    date: new Date(Date.now() - 86400000 * 5).toISOString(),
    notes: 'Terlambat 30 menit',
    reportedBy: 'Satpam',
  }
];
