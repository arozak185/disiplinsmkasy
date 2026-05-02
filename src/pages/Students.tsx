import { useState } from 'react';
import { useStore } from '@/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, Search, Trash2, AlertTriangle, AlertCircle, Printer } from 'lucide-react';
import { Student } from '@/types';
import { Navigate } from 'react-router-dom';

export default function Students() {
  const { students, addStudent, deleteStudent, currentUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({ nisn: '', name: '', class: '', major: '' });

  if (currentUser?.role === 'Siswa' || currentUser?.role === 'OrangTua') {
    return <Navigate to="/" replace />;
  }

  const isSuperadmin = currentUser?.role === 'Superadmin';

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.nisn.includes(searchTerm)
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if(newStudent.nisn && newStudent.name && newStudent.class && newStudent.major) {
      addStudent(newStudent);
      setNewStudent({ nisn: '', name: '', class: '', major: '' });
      setIsAddOpen(false);
    }
  };

  const getStatus = (points: number) => {
    if (points >= 100) return { label: 'Pindah Sekolah', color: 'bg-red-100 text-red-800' };
    if (points >= 75) return { label: 'Panggilan Ortu', color: 'bg-orange-100 text-orange-800' };
    if (points >= 50) return { label: 'Peringatan', color: 'bg-yellow-100 text-yellow-800' };
    return { label: 'Aman', color: 'bg-green-100 text-green-800' };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Data Siswa</h1>
          <p className="text-sm text-gray-500 print:hidden">Kelola data siswa dan pantau total poin pelanggaran.</p>
        </div>
        <div className="flex items-center gap-2 print:hidden">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="w-4 h-4 mr-2" /> Cetak Laporan
          </Button>
          {isSuperadmin && (
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
              <DialogTrigger asChild>
                <Button className="bg-red-600 hover:bg-red-700">
                  <Plus className="mr-2 h-4 w-4" /> Tambah Siswa
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Tambah Data Siswa Baru</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAdd} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="nisn">NISN</Label>
                    <Input id="nisn" required value={newStudent.nisn} onChange={e => setNewStudent({...newStudent, nisn: e.target.value})} placeholder="Contoh: 0011223344" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Nama Lengkap</Label>
                    <Input id="name" required value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} placeholder="Masukkan nama..." />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="class">Kelas</Label>
                      <Input id="class" required value={newStudent.class} onChange={e => setNewStudent({...newStudent, class: e.target.value})} placeholder="X/XI/XII" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="major">Jurusan</Label>
                      <Input id="major" required value={newStudent.major} onChange={e => setNewStudent({...newStudent, major: e.target.value})} placeholder="TKJ/RPL/dsb" />
                    </div>
                  </div>
                  <Button type="submit" className="w-full bg-red-600 hover:bg-red-700">Simpan Data</Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 overflow-hidden print:shadow-none print:border-none">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between print:hidden">
            <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input 
                  placeholder="Cari berdasarkan nama atau NISN..." 
                  className="pl-9 bg-gray-50 border-transparent focus-visible:bg-white"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50/50">
              <TableRow>
                <TableHead className="w-[120px] font-semibold">NISN</TableHead>
                <TableHead className="font-semibold">Nama Siswa</TableHead>
                <TableHead className="font-semibold">Kelas & Jurusan</TableHead>
                <TableHead className="font-semibold text-center">Status & Poin</TableHead>
                {isSuperadmin && <TableHead className="text-right font-semibold print:hidden">Aksi</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.length > 0 ? filteredStudents.map((student) => {
                const status = getStatus(student.totalPoints);
                return (
                  <TableRow key={student.id} className="hover:bg-gray-50/50 transition-colors print:border-b">
                    <TableCell className="font-medium text-gray-600">{student.nisn}</TableCell>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell className="text-gray-500">
                      {student.class} {student.major}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider print:border print:bg-transparent ${status.color}`}>
                          {status.label}
                        </span>
                        <span className="text-xs font-semibold text-gray-500">
                          {student.totalPoints} Pts
                        </span>
                      </div>
                    </TableCell>
                    {isSuperadmin && (
                      <TableCell className="text-right print:hidden">
                        <Button variant="ghost" size="icon" onClick={() => {
                            if(confirm('Yakin ingin menghapus data siswa ini? Semua record pelanggarannya akan ikut terhapus.')) {
                                deleteStudent(student.id);
                            }
                        }} className="text-gray-400 hover:text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                );
              }) : (
                 <TableRow>
                    <TableCell colSpan={isSuperadmin ? 5 : 4} className="h-24 text-center text-gray-500">
                        Tidak ada data siswa ditemukan.
                    </TableCell>
                 </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
