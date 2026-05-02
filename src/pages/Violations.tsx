import { useState } from 'react';
import { useStore } from '@/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Search, Trash2, Edit, Printer } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { Navigate } from 'react-router-dom';
import { ViolationRecord } from '@/types';

export default function Violations() {
  const { records, students, rules, addRecord, updateRecord, deleteRecord, currentUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ViolationRecord | null>(null);
  
  if (currentUser?.role === 'Siswa' || currentUser?.role === 'OrangTua') {
    return <Navigate to="/" replace />;
  }

  const isSuperadmin = currentUser?.role === 'Superadmin';

  const [newRecord, setNewRecord] = useState({
    studentId: '',
    violationTypeId: '',
    notes: '',
    reportedBy: currentUser?.name || ''
  });

  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [printConfig, setPrintConfig] = useState<{
    type: 'all' | 'student' | 'date';
    studentId?: string;
    date?: string;
  } | null>(null);

  const [printForm, setPrintForm] = useState<{
    type: 'all' | 'student' | 'date';
    studentId: string;
    date: string;
  }>({
    type: 'all',
    studentId: '',
    date: new Date().toISOString().split('T')[0]
  });

  const handlePrint = (e: React.FormEvent) => {
    e.preventDefault();
    setPrintConfig(printForm);
    setPrintModalOpen(false);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const getStatus = (points: number) => {
    if (points >= 100) return { label: 'Pindah Sekolah' };
    if (points >= 75) return { label: 'Panggilan Ortu' };
    if (points >= 50) return { label: 'Peringatan' };
    return { label: 'Aman' };
  };

  const sortedRecords = [...records].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  const filteredRecords = sortedRecords.filter(r => {
    const student = students.find(s => s.id === r.studentId);
    if (!student) return false;
    return student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
           student.nisn.includes(searchTerm);
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if(newRecord.studentId && newRecord.violationTypeId && newRecord.reportedBy) {
      addRecord(newRecord);
      setNewRecord({ studentId: '', violationTypeId: '', notes: '', reportedBy: currentUser?.name || '' });
      setIsAddOpen(false);
    }
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if(editingRecord && editingRecord.studentId && editingRecord.violationTypeId && editingRecord.reportedBy) {
      updateRecord(editingRecord);
      setEditingRecord(null);
    }
  };

  const printRecords = sortedRecords.filter(r => {
    if (!printConfig) return false;
    if (printConfig.type === 'student' && printConfig.studentId) {
      return r.studentId === printConfig.studentId;
    }
    if (printConfig.type === 'date' && printConfig.date) {
      return r.date.startsWith(printConfig.date); // e.g. "2026-05-02"
    }
    return true; // type === 'all'
  });

  const getPrintTitle = () => {
    if (!printConfig) return '';
    if (printConfig.type === 'student') {
      const s = students.find(x => x.id === printConfig.studentId);
      return `Laporan Pelanggaran Siswa: ${s?.name || ''}`;
    }
    if (printConfig.type === 'date') {
        return `Laporan Pelanggaran Tanggal: ${format(parseISO(printConfig.date!), 'dd MMMM yyyy', { locale: id })}`;
    }
    return 'Laporan Keseluruhan Pelanggaran';
  };

  const printStudentInfo = printConfig?.type === 'student' ? students.find(x => x.id === printConfig.studentId) : null;

  return (
    <div className="space-y-6">
      {/* --- PRINT ONLY VIEW --- */}
      <div className="hidden print:block w-full text-black">
        <div className="text-center mb-8 border-b-2 border-black pb-4">
            <h1 className="text-2xl font-bold uppercase tracking-wider">Rekapitulasi Pelanggaran Tata Tertib</h1>
            <p className="text-lg">SMK As-Syafi'iyah</p>
            <p className="text-sm mt-2">{getPrintTitle()}</p>
        </div>

        {printStudentInfo && (
            <div className="mb-6 grid grid-cols-2 gap-4 text-sm border p-4 rounded-lg bg-gray-50 print:border-black print:bg-transparent">
                <div>
                   <p><span className="font-semibold inline-block w-24">Nama:</span> {printStudentInfo.name}</p>
                   <p><span className="font-semibold inline-block w-24">NISN:</span> {printStudentInfo.nisn}</p>
                   <p><span className="font-semibold inline-block w-24">Kelas:</span> {printStudentInfo.class}</p>
                </div>
                <div>
                   <p><span className="font-semibold inline-block w-32">Total Poin:</span> {printStudentInfo.totalPoints} Pts</p>
                   <p><span className="font-semibold inline-block w-32">Status:</span> {getStatus(printStudentInfo.totalPoints).label}</p>
                   <p><span className="font-semibold inline-block w-32">Dicetak Tgl:</span> {format(new Date(), 'dd MMM yyyy', { locale: id })}</p>
                </div>
            </div>
        )}

        {printConfig?.type !== 'student' && (
            <div className="mb-4 text-sm">
                <p>Dicetak pada: {format(new Date(), 'dd MMMM yyyy, HH:mm', { locale: id })}</p>
            </div>
        )}

        <table className="w-full text-sm border-collapse border border-black text-left">
            <thead>
                <tr className="border-b border-black">
                    <th className="p-2 border-r border-black font-semibold">Tanggal</th>
                    {printConfig?.type !== 'student' && <th className="p-2 border-r border-black font-semibold">Nama Siswa</th>}
                    <th className="p-2 border-r border-black font-semibold">Pelanggaran</th>
                    <th className="p-2 border-r border-black font-semibold text-center">Poin</th>
                    <th className="p-2 font-semibold">Petugas</th>
                </tr>
            </thead>
            <tbody>
                {printRecords.length > 0 ? printRecords.map(record => {
                    const student = students.find(s => s.id === record.studentId);
                    const rule = rules.find(r => r.id === record.violationTypeId);
                    if (!student || !rule) return null;
                    return (
                        <tr key={record.id} className="border-b border-gray-300 print:border-black">
                            <td className="p-2 border-r border-black">{format(parseISO(record.date), 'dd/MM/yyyy HH:mm')}</td>
                            {printConfig?.type !== 'student' && <td className="p-2 border-r border-black">{student.name}</td>}
                            <td className="p-2 border-r border-black">{rule.name}</td>
                            <td className="p-2 border-r border-black text-center">+{rule.points}</td>
                            <td className="p-2">{record.reportedBy}</td>
                        </tr>
                    );
                }) : (
                    <tr>
                        <td colSpan={printConfig?.type !== 'student' ? 5 : 4} className="p-4 text-center italic">Tidak ada data untuk laporan ini.</td>
                    </tr>
                )}
            </tbody>
        </table>
      </div>
      {/* ----------------------- */}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Catatan Pelanggaran</h1>
          <p className="text-sm text-gray-500">Rekapitulasi riwayat pelanggaran tata tertib.</p>
        </div>
        <div className="flex gap-2">
            <Dialog open={printModalOpen} onOpenChange={setPrintModalOpen}>
              <DialogTrigger asChild>
                <Button variant="outline"><Printer className="w-4 h-4 mr-2" /> Cetak Laporan</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Cetak Rekapitulasi</DialogTitle>
                </DialogHeader>
                <form onSubmit={handlePrint} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label>Tipe Laporan</Label>
                    <Select value={printForm.type} onValueChange={(val: any) => setPrintForm({...printForm, type: val})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Keseluruhan</SelectItem>
                        <SelectItem value="student">Per Siswa</SelectItem>
                        <SelectItem value="date">Per Tanggal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {printForm.type === 'student' && (
                      <div className="space-y-2">
                        <Label>Pilih Siswa</Label>
                        <Select required value={printForm.studentId} onValueChange={val => setPrintForm({...printForm, studentId: val})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih Siswa..." />
                          </SelectTrigger>
                          <SelectContent>
                            {students.map(s => (
                              <SelectItem key={s.id} value={s.id}>{s.name} ({s.nisn})</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                  )}

                  {printForm.type === 'date' && (
                      <div className="space-y-2">
                        <Label>Pilih Tanggal</Label>
                        <Input type="date" required value={printForm.date} onChange={e => setPrintForm({...printForm, date: e.target.value})} />
                      </div>
                  )}

                  <Button type="submit" className="w-full">Tampilkan & Cetak</Button>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
              <DialogTrigger asChild>
                <Button className="bg-red-600 hover:bg-red-700">
                  <Plus className="mr-2 h-4 w-4" /> Catat Kasus Baru
                </Button>
              </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Catat Pelanggaran Siswa</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Pilih Siswa</Label>
                <Select value={newRecord.studentId} onValueChange={val => setNewRecord({...newRecord, studentId: val})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Siswa..." />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name} ({s.nisn})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Jenis Pelanggaran</Label>
                <Select value={newRecord.violationTypeId} onValueChange={val => setNewRecord({...newRecord, violationTypeId: val})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Pelanggaran..." />
                  </SelectTrigger>
                  <SelectContent>
                    {rules.map(r => (
                      <SelectItem key={r.id} value={r.id}>{r.name} (+{r.points} Pts)</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reportedBy">Pelapor / Penindak</Label>
                <Input id="reportedBy" required value={newRecord.reportedBy} onChange={e => setNewRecord({...newRecord, reportedBy: e.target.value})} placeholder="Nama Guru/Staf..." />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Catatan Kejadian (Opsional)</Label>
                <Textarea id="notes" value={newRecord.notes} onChange={e => setNewRecord({...newRecord, notes: e.target.value})} placeholder="Deskripsi tambahan..." />
              </div>

              <Button type="submit" className="w-full bg-red-600 hover:bg-red-700">Simpan Catatan</Button>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 overflow-hidden print:hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input 
                  placeholder="Cari nama siswa atau NISN..." 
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
                <TableHead className="font-semibold">Tanggal</TableHead>
                <TableHead className="font-semibold">Nama Siswa</TableHead>
                <TableHead className="font-semibold">Pelanggaran & Poin</TableHead>
                <TableHead className="font-semibold">Ditindak Oleh</TableHead>
                {isSuperadmin && <TableHead className="text-right font-semibold">Aksi</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.length > 0 ? filteredRecords.map((record) => {
                const student = students.find(s => s.id === record.studentId);
                const rule = rules.find(r => r.id === record.violationTypeId);
                if (!student || !rule) return null;

                return (
                  <TableRow key={record.id} className="hover:bg-gray-50/50 transition-colors">
                    <TableCell className="font-medium text-gray-600 whitespace-nowrap">
                        {format(parseISO(record.date), 'dd MMM yyyy, HH:mm', { locale: id })}
                    </TableCell>
                    <TableCell>
                        <p className="font-medium">{student.name}</p>
                        <p className="text-xs text-muted-foreground">{student.class} {student.major}</p>
                    </TableCell>
                    <TableCell>
                        <p className="font-medium text-gray-900">{rule.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                rule.category === 'Berat' ? 'bg-red-100 text-red-700' :
                                rule.category === 'Sedang' ? 'bg-orange-100 text-orange-700' :
                                'bg-yellow-100 text-yellow-700'
                            }`}>
                                {rule.category}
                            </span>
                            <span className="text-xs font-semibold text-red-600">+{rule.points} Pts</span>
                        </div>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                        {record.reportedBy}
                    </TableCell>
                    {isSuperadmin && (
                      <TableCell className="text-right space-x-2">
                        <Dialog open={editingRecord?.id === record.id} onOpenChange={(open) => !open && setEditingRecord(null)}>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => setEditingRecord(record)} className="text-gray-400 hover:text-blue-600">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          {editingRecord?.id === record.id && (
                            <DialogContent className="sm:max-w-[425px]">
                              <DialogHeader>
                                <DialogTitle className="text-left">Edit Pelanggaran</DialogTitle>
                              </DialogHeader>
                              <form onSubmit={handleEdit} className="space-y-4 mt-4 text-left">
                                <div className="space-y-2">
                                  <Label>Pilih Siswa</Label>
                                  <Select value={editingRecord.studentId} onValueChange={val => setEditingRecord({...editingRecord, studentId: val})}>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {students.map(s => (
                                        <SelectItem key={s.id} value={s.id}>{s.name} ({s.nisn})</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label>Jenis Pelanggaran</Label>
                                  <Select value={editingRecord.violationTypeId} onValueChange={val => setEditingRecord({...editingRecord, violationTypeId: val})}>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {rules.map(r => (
                                        <SelectItem key={r.id} value={r.id}>{r.name} (+{r.points} Pts)</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="edit-reportedBy">Pelapor / Penindak</Label>
                                  <Input id="edit-reportedBy" required value={editingRecord.reportedBy} onChange={e => setEditingRecord({...editingRecord, reportedBy: e.target.value})} />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="edit-notes">Catatan Kejadian</Label>
                                  <Textarea id="edit-notes" value={editingRecord.notes} onChange={e => setEditingRecord({...editingRecord, notes: e.target.value})} />
                                </div>
                                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white">Simpan Perubahan</Button>
                              </form>
                            </DialogContent>
                          )}
                        </Dialog>
                        <Button variant="ghost" size="icon" onClick={() => {
                            if(confirm('Yakin ingin menghapus catatan pelanggaran ini?')) {
                                deleteRecord(record.id);
                            }
                        }} className="text-gray-400 hover:text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                )
              }) : (
                 <TableRow>
                    <TableCell colSpan={isSuperadmin ? 5 : 4} className="h-24 text-center text-gray-500">
                        Tidak ada catatan pelanggaran ditemukan.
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
