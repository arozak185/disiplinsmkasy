import { useState } from 'react';
import { useStore } from '@/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Trash2, Edit } from 'lucide-react';
import { ViolationCategory, ViolationType } from '@/types';
import { Navigate } from 'react-router-dom';

export default function Rules() {
  const { rules, addRule, updateRule, deleteRule, currentUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<ViolationType | null>(null);
  
  if (currentUser?.role !== 'Superadmin') {
    return <Navigate to="/" replace />;
  }

  const [newRule, setNewRule] = useState({
    name: '',
    category: 'Ringan' as ViolationCategory,
    points: 0
  });

  const filteredRules = rules.filter(r => r.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if(newRule.name && newRule.points > 0) {
      addRule(newRule);
      setNewRule({ name: '', category: 'Ringan', points: 0 });
      setIsAddOpen(false);
    }
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if(editingRule && editingRule.name && editingRule.points > 0) {
      updateRule(editingRule);
      setEditingRule(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Aturan & Poin</h1>
          <p className="text-sm text-gray-500">Definisi jenis pelanggaran beserta bobot poinnya.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger render={<Button className="bg-emerald-600 hover:bg-emerald-700 text-white" />}>
            <Plus className="mr-2 h-4 w-4" /> Tambah Aturan
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Tambah Aturan Baru</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Deskripsi Pelanggaran</Label>
                <Input id="name" required value={newRule.name} onChange={e => setNewRule({...newRule, name: e.target.value})} placeholder="Contoh: Terlambat..." />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Kategori</Label>
                  <Select value={newRule.category} onValueChange={val => setNewRule({...newRule, category: val as ViolationCategory})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Ringan">Ringan</SelectItem>
                      <SelectItem value="Sedang">Sedang</SelectItem>
                      <SelectItem value="Berat">Berat</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="points">Bobot Poin</Label>
                  <Input id="points" type="number" min="1" required value={newRule.points || ''} onChange={e => setNewRule({...newRule, points: parseInt(e.target.value) || 0})} placeholder="Misal: 5" />
                </div>
              </div>

              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">Simpan Aturan</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input 
                  placeholder="Cari aturan pelanggaran..." 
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
                <TableHead className="font-semibold">Deskripsi Pelanggaran</TableHead>
                <TableHead className="font-semibold w-[150px]">Kategori</TableHead>
                <TableHead className="font-semibold text-center w-[120px]">Bobot Poin</TableHead>
                <TableHead className="text-right font-semibold w-[100px]">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRules.length > 0 ? filteredRules.map((rule) => (
                <TableRow key={rule.id} className="hover:bg-gray-50/50 transition-colors">
                  <TableCell className="font-medium text-gray-900">{rule.name}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium ${
                        rule.category === 'Berat' ? 'bg-red-100 text-red-800' :
                        rule.category === 'Sedang' ? 'bg-orange-100 text-orange-800' :
                        'bg-yellow-100 text-yellow-800'
                    }`}>
                        {rule.category}
                    </span>
                  </TableCell>
                  <TableCell className="text-center font-bold text-red-600">
                    +{rule.points}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Dialog open={editingRule?.id === rule.id} onOpenChange={(open) => !open && setEditingRule(null)}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => setEditingRule(rule)} className="text-gray-400 hover:text-blue-600">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      {editingRule?.id === rule.id && (
                        <DialogContent className="sm:max-w-[425px]">
                          <DialogHeader>
                            <DialogTitle className="text-left">Edit Aturan</DialogTitle>
                          </DialogHeader>
                          <form onSubmit={handleEdit} className="space-y-4 mt-4 text-left">
                            <div className="space-y-2">
                              <Label htmlFor="edit-name">Deskripsi Pelanggaran</Label>
                              <Input id="edit-name" required value={editingRule.name} onChange={e => setEditingRule({...editingRule, name: e.target.value})} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>Kategori</Label>
                                <Select value={editingRule.category} onValueChange={val => setEditingRule({...editingRule, category: val as ViolationCategory})}>
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="Ringan">Ringan</SelectItem>
                                    <SelectItem value="Sedang">Sedang</SelectItem>
                                    <SelectItem value="Berat">Berat</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="edit-points">Bobot Poin</Label>
                                <Input id="edit-points" type="number" min="1" required value={editingRule.points || ''} onChange={e => setEditingRule({...editingRule, points: parseInt(e.target.value) || 0})} />
                              </div>
                            </div>
                            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white">Simpan Perubahan</Button>
                          </form>
                        </DialogContent>
                      )}
                    </Dialog>
                    <Button variant="ghost" size="icon" onClick={() => {
                        if(confirm('Yakin ingin menghapus aturan ini?')) {
                            deleteRule(rule.id);
                        }
                    }} className="text-gray-400 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                 <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-gray-500">
                        Tidak ada aturan spesifik yang ditemukan.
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
