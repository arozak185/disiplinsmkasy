import { useState } from 'react';
import { useStore } from '../store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ShieldAlert, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Login() {
  const { login } = useStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!username || !password) {
      setError('Masukkan username dan password.');
      return;
    }

    const success = login(username, password);
    if (!success) {
      setError('Username atau password tidak ditemukan.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md shadow-lg border-0 rounded-2xl">
        <CardHeader className="space-y-3 pb-6 text-center">
          <div className="mx-auto w-24 h-24 flex items-center justify-center mb-2">
            <img src="https://iili.io/qfyg44I.png" alt="Logo SMK As-Syafi'iyah" className="w-full h-full object-contain" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-gray-900">
            Tata Tertib As-Syafi'iyah
          </CardTitle>
          <CardDescription>
            Silakan login untuk mengakses sistem
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700" htmlFor="username">
                Username / NISN
              </label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="NISN / wali+NISN / admin / guru"
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700" htmlFor="password">
                Password
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (123456)"
                className="w-full"
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white shadow-sm mt-4"
            >
              Masuk
            </Button>
          </form>

          <div className="mt-8 bg-gray-50 border p-4 rounded-xl text-xs text-gray-500 space-y-2">
            <p className="font-semibold text-gray-700 mb-1">Panduan Login (Prototype):</p>
            <ul className="list-disc pl-4 space-y-1">
              <li><span className="font-medium text-gray-700">Superadmin:</span> admin / 123456</li>
              <li><span className="font-medium text-gray-700">Guru Piket:</span> guru / 123456</li>
              <li><span className="font-medium text-gray-700">Siswa (Contoh):</span> 0011223344 / 123456</li>
              <li><span className="font-medium text-gray-700">Orang Tua (Contoh):</span> wali0011223344 / 123456</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
