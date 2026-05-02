import { useStore } from '@/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, AlertTriangle, Scale, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

export default function Dashboard() {
  const { students, records, rules, currentUser } = useStore();

  if (currentUser?.role === 'Siswa' || currentUser?.role === 'OrangTua') {
    return <StudentDashboard studentId={currentUser.studentId!} />;
  }

  const totalStudents = students.length;
  const activeViolationsCount = records.length;
  const topViolators = [...students].sort((a,b) => b.totalPoints - a.totalPoints).slice(0, 5);
  const recentRecords = [...records].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Dashboard</h1>
        <p className="text-gray-500">Ringkasan sistem pendisiplinan siswa SMK As-Syafi'iyah</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border-none shadow-sm shadow-black/5">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Total Siswa</p>
                <h3 className="text-2xl font-bold text-gray-900">{totalStudents}</h3>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="rounded-2xl border-none shadow-sm shadow-black/5">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-red-50 text-red-600 rounded-full">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Total Pelanggaran</p>
                <h3 className="text-2xl font-bold text-gray-900">{activeViolationsCount}</h3>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-none shadow-sm shadow-black/5">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-full">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Rataan Poin</p>
                <h3 className="text-2xl font-bold text-gray-900">
                  {students.length ? Math.round(students.reduce((acc, curr) => acc + curr.totalPoints, 0) / students.length) : 0}
                </h3>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-none shadow-sm shadow-black/5">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-full">
                <Scale className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Jenis Aturan</p>
                <h3 className="text-2xl font-bold text-gray-900">{rules.length}</h3>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4 rounded-2xl border-none shadow-sm shadow-black/5">
          <CardHeader>
            <CardTitle>Siswa Dengan Poin Terbanyak</CardTitle>
            <CardDescription>Perlu perhatian khusus dari Bimbingan Konseling</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
               {topViolators.length > 0 ? topViolators.map((student, index) => (
                 <div key={student.id} className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-semibold text-gray-600 text-sm">
                       {index + 1}
                     </div>
                     <div>
                       <p className="font-medium text-sm leading-none">{student.name}</p>
                       <p className="text-xs text-muted-foreground mt-1">{student.class} {student.major} • NISN: {student.nisn}</p>
                     </div>
                   </div>
                   <div className="font-semibold text-red-600 text-sm">
                     {student.totalPoints} Pts
                   </div>
                 </div>
               )) : <p className="text-sm text-gray-500">Belum ada data siswa bermasalah.</p>}
             </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 rounded-2xl border-none shadow-sm shadow-black/5">
          <CardHeader>
            <CardTitle>Pelanggaran Terbaru</CardTitle>
            <CardDescription>Aktivitas pelanggaran yang baru tercatat</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentRecords.length > 0 ? recentRecords.map(record => {
                const student = students.find(s => s.id === record.studentId);
                const rule = rules.find(r => r.id === record.violationTypeId);
                if (!student || !rule) return null;
                return (
                  <div key={record.id} className="flex flex-col border-b pb-3 last:border-0 last:pb-0">
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-medium text-sm text-gray-900">{student.name}</p>
                      <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                        {format(parseISO(record.date), 'd MMM yyyy', { locale: id })}
                      </span>
                    </div>
                    <p className="text-xs text-red-600 font-medium mb-1">{rule.name} (+{rule.points})</p>
                    {record.notes && <p className="text-xs text-gray-500 italic line-clamp-1">"{record.notes}"</p>}
                  </div>
                );
              }) : <p className="text-sm text-gray-500">Belum ada pelanggaran terbaru.</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StudentDashboard({ studentId }: { studentId: string }) {
  const { students, records, rules } = useStore();
  const student = students.find(s => s.id === studentId);

  if (!student) return <div>Data Siswa tidak ditemukan.</div>;

  const studentRecords = records
    .filter(r => r.studentId === student.id)
    .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getStatus = (points: number) => {
    if (points >= 100) return { label: 'Rekomendasi Pindah Sekolah', color: 'bg-red-100 text-red-800 border-red-200', icon: AlertTriangle };
    if (points >= 75) return { label: 'Dipanggil Orang Tua', color: 'bg-orange-100 text-orange-800 border-orange-200', icon: AlertCircle };
    if (points >= 50) return { label: 'Diberi Peringatan', color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: AlertCircle };
    return { label: 'Aman', color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircle2 };
  };

  const status = getStatus(student.totalPoints);
  const StatusIcon = status.icon;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Halo, {student.name}</h1>
        <p className="text-gray-500">Berikut adalah rekapitulasi poin kedisiplinan Anda</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="rounded-2xl border-none shadow-sm shadow-black/5">
           <CardHeader className="pb-2">
             <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Poin Pelanggaran</CardTitle>
           </CardHeader>
           <CardContent>
             <div className="flex items-baseline gap-2">
               <span className="text-5xl font-black text-gray-900">{student.totalPoints}</span>
               <span className="text-gray-500 font-medium">Pts</span>
             </div>
           </CardContent>
        </Card>

        <Card className={`rounded-2xl border bg-white ${status.color.replace('text-', 'text-opacity-0 ').replace('bg-', 'border-l-[6px] border-l-')}`}>
           <CardHeader className="pb-2">
             <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wider">Status Disiplin</CardTitle>
           </CardHeader>
           <CardContent>
              <div className="flex items-center gap-3">
                 <div className={`p-3 rounded-full ${status.color.split(' ')[0]} ${status.color.split(' ')[1]}`}>
                    <StatusIcon className="w-6 h-6" />
                 </div>
                 <div className={`font-bold text-lg ${status.color.split(' ')[1]}`}>
                    {status.label}
                 </div>
              </div>
              <p className="text-xs text-gray-500 mt-4">
                 Batas poin: Peringatan (50), Panggilan Ortu (75), Pindah Sekolah (100).
              </p>
           </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-none shadow-sm shadow-black/5">
        <CardHeader>
          <CardTitle>Riwayat Pelanggaran</CardTitle>
          <CardDescription>Daftar aktivitas pelanggaran yang tercatat pada akun ini</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {studentRecords.length > 0 ? studentRecords.map(record => {
              const rule = rules.find(r => r.id === record.violationTypeId);
              if (!rule) return null;
              return (
                <div key={record.id} className="flex flex-col sm:flex-row sm:items-center justify-between border border-gray-100 p-4 rounded-xl bg-gray-50/50">
                   <div className="flex-1 min-w-0 mb-3 sm:mb-0">
                     <p className="font-semibold text-gray-900 truncate">{rule.name}</p>
                     <div className="flex items-center gap-2 mt-1">
                       <span className="text-xs font-medium text-gray-500">
                         {format(parseISO(record.date), 'dd MMMM yyyy, HH:mm', { locale: id })}
                       </span>
                       <span className="text-gray-300">•</span>
                       <span className="text-xs text-gray-500">Oleh: {record.reportedBy}</span>
                     </div>
                     {record.notes && <p className="text-sm mt-2 text-gray-600 italic">"{record.notes}"</p>}
                   </div>
                   <div className="flex-shrink-0">
                      <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-red-100 text-red-700 font-bold text-sm">
                        +{rule.points} Pts
                      </span>
                   </div>
                </div>
              );
            }) : (
              <div className="text-center py-8">
                <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3 opacity-50" />
                <p className="text-gray-500">Bagus! Tidak ada catatan pelanggaran.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
