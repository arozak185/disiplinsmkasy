import React, { useState } from 'react';
import { useStore } from '../store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Trash2, Edit } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { Role, User } from '@/types';

export default function Users() {
  const { users, addUser, updateUser, deleteUser, currentUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  if (currentUser?.role !== 'Superadmin') {
    return <Navigate to="/" replace />;
  }

  const [newUser, setNewUser] = useState<Omit<User, 'id'>>({
    name: '',
    username: '',
    password: '',
    role: 'GuruPiket',
  });

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if(newUser.name && newUser.username && newUser.password && newUser.role) {
      addUser(newUser);
      setNewUser({ name: '', username: '', password: '', role: 'GuruPiket' });
      setIsAddOpen(false);
    }
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if(editingUser && editingUser.name && editingUser.username && editingUser.password && editingUser.role) {
      updateUser(editingUser);
      setEditingUser(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Kelola Pengguna</h1>
          <p className="text-sm text-gray-500">Manajemen data akses pengguna sistem.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-red-600 hover:bg-red-700">
              <Plus className="mr-2 h-4 w-4" /> Tambah Pengguna
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Tambah Pengguna Baru</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nama Lengkap</Label>
                <Input id="name" required value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} placeholder="Nama..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input id="username" required value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} placeholder="Username..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" required type="password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} placeholder="Password..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select value={newUser.role} onValueChange={(val: Role) => setNewUser({...newUser, role: val})}>
                  <SelectTrigger id="role">
                    <SelectValue placeholder="Pilih Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Superadmin">Superadmin</SelectItem>
                    <SelectItem value="GuruPiket">Guru Piket</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full bg-red-600 hover:bg-red-700">Simpan Data</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 overflow-hidden">
        <div className="p-4 border-b border-gray-100/50">
            <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input 
                  placeholder="Cari berdasarkan nama atau username..." 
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
                <TableHead className="font-semibold">Nama</TableHead>
                <TableHead className="font-semibold">Username</TableHead>
                <TableHead className="font-semibold">Role</TableHead>
                <TableHead className="font-semibold text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length > 0 ? filteredUsers.map((user) => (
                <TableRow key={user.id} className="hover:bg-gray-50/50 transition-colors">
                  <TableCell className="font-medium text-gray-900">{user.name}</TableCell>
                  <TableCell className="text-gray-500">{user.username}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                      {user.role}
                    </span>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Dialog open={editingUser?.id === user.id} onOpenChange={(open) => !open && setEditingUser(null)}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => setEditingUser(user)} className="text-gray-400 hover:text-blue-600">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      {editingUser?.id === user.id && (
                        <DialogContent className="sm:max-w-[425px]">
                          <DialogHeader>
                            <DialogTitle className="text-left">Edit Pengguna</DialogTitle>
                          </DialogHeader>
                          <form onSubmit={handleEdit} className="space-y-4 mt-4 text-left">
                            <div className="space-y-2">
                              <Label htmlFor="edit-name">Nama Lengkap</Label>
                              <Input id="edit-name" required value={editingUser.name} onChange={e => setEditingUser({...editingUser, name: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="edit-username">Username</Label>
                              <Input id="edit-username" required value={editingUser.username} onChange={e => setEditingUser({...editingUser, username: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="edit-password">Password</Label>
                              <Input id="edit-password" required type="password" value={editingUser.password || ''} onChange={e => setEditingUser({...editingUser, password: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="edit-role">Role</Label>
                              <Select value={editingUser.role} onValueChange={(val: Role) => setEditingUser({...editingUser, role: val})}>
                                <SelectTrigger id="edit-role">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Superadmin">Superadmin</SelectItem>
                                  <SelectItem value="GuruPiket">Guru Piket</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white">Simpan Perubahan</Button>
                          </form>
                        </DialogContent>
                      )}
                    </Dialog>
                    <Button variant="ghost" size="icon" onClick={() => {
                        if(confirm('Yakin ingin menghapus pengguna ini?')) {
                            deleteUser(user.id);
                        }
                    }} className="text-gray-400 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                 <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-gray-500">
                        Tidak ada pengguna ditemukan.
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
