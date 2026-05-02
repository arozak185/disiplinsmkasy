import React, { createContext, useContext, useState, useEffect } from 'react';
import { Student, ViolationRecord, ViolationType, User } from './types';
import { INITIAL_RECORDS, INITIAL_STUDENTS, INITIAL_VIOLATION_TYPES } from './data';

interface StoreContextType {
  students: Student[];
  records: ViolationRecord[];
  rules: ViolationType[];
  currentUser: User | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  addRecord: (record: Omit<ViolationRecord, 'id' | 'date'>) => void;
  users: User[];
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (user: User) => void;
  deleteUser: (id: string) => void;
  updateRecord: (record: ViolationRecord) => void;
  updateRule: (rule: ViolationType) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;
  addRule: (rule: Omit<ViolationType, 'id'>) => void;
  deleteRule: (id: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within a StoreProvider');
  return context;
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('as_students');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });

  const [records, setRecords] = useState<ViolationRecord[]>(() => {
    const saved = localStorage.getItem('as_records');
    return saved ? JSON.parse(saved) : INITIAL_RECORDS;
  });

  const [rules, setRules] = useState<ViolationType[]>(() => {
    const saved = localStorage.getItem('as_rules');
    return saved ? JSON.parse(saved) : INITIAL_VIOLATION_TYPES;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('as_users');
    return saved ? JSON.parse(saved) : [
      { id: 'u1', username: 'admin', role: 'Superadmin', name: 'Super Administrator', password: '123456' },
      { id: 'u2', username: 'guru', role: 'GuruPiket', name: 'Guru Piket', password: '123456' }
    ];
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('as_user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    localStorage.setItem('as_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('as_records', JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    localStorage.setItem('as_rules', JSON.stringify(rules));
  }, [rules]);

  useEffect(() => {
    localStorage.setItem('as_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('as_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('as_user');
    }
  }, [currentUser]);

  // Derived state to update total points
  useEffect(() => {
    const newStudents = students.map(student => {
      const studentRecords = records.filter(r => r.studentId === student.id);
      const points = studentRecords.reduce((total, r) => {
        const rule = rules.find(ru => ru.id === r.violationTypeId);
        return total + (rule?.points || 0);
      }, 0);
      return { ...student, totalPoints: points };
    });
    
    // Only update if points have changed to avoid infinite loop
    const hasChanges = newStudents.some((ns, i) => ns.totalPoints !== students[i].totalPoints);
    if (hasChanges) {
      setStudents(newStudents);
    }
  }, [records, rules]);

  const login = (username: string, password: string): boolean => {
    // Check users table
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      setCurrentUser(user);
      return true;
    }

    // Pseudo-auth for prototype/fallback
    if (password === '123456') {
      const fallbackUser = users.find(u => u.username === username && (u.username === 'admin' || u.username === 'guru'));
      if (fallbackUser) {
        setCurrentUser(fallbackUser);
        return true;
      }
    }

    if (password !== '123456') return false;

    // Check for "waliNISN" (Orang Tua)
    if (username.startsWith('wali')) {
      const nisn = username.replace('wali', '');
      const student = students.find(s => s.nisn === nisn);
      if (student) {
        setCurrentUser({ id: `u_wali_${student.id}`, username, role: 'OrangTua', name: `Orang Tua ${student.name}`, studentId: student.id });
        return true;
      }
    }

    // Check for "NISN" (Siswa)
    const student = students.find(s => s.nisn === username);
    if (student) {
      setCurrentUser({ id: `u_siswa_${student.id}`, username, role: 'Siswa', name: student.name, studentId: student.id });
      return true;
    }

    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const addRecord = (record: Omit<ViolationRecord, 'id' | 'date'>) => {
    const newRecord: ViolationRecord = {
      ...record,
      id: `rec_${Date.now()}`,
      date: new Date().toISOString(),
    };
    setRecords(prev => [newRecord, ...prev]);
  };

  const updateRecord = (record: ViolationRecord) => {
    setRecords(prev => prev.map(r => r.id === record.id ? record : r));
  };

  const deleteRecord = (id: string) => {
    setRecords(prev => prev.filter(r => r.id !== id));
  };

  const addStudent = (student: Omit<Student, 'id' | 'totalPoints'>) => {
    const newStudent: Student = {
      ...student,
      id: `std_${Date.now()}`,
      totalPoints: 0,
    };
    setStudents(prev => [...prev, newStudent]);
  };

  const updateStudent = (student: Student) => {
    setStudents(prev => prev.map(s => s.id === student.id ? student : s));
  };

  const deleteStudent = (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
    setRecords(prev => prev.filter(r => r.studentId !== id)); // Cascade delete
  };

  const addRule = (rule: Omit<ViolationType, 'id'>) => {
    const newRule: ViolationType = {
      ...rule,
      id: `rule_${Date.now()}`,
    };
    setRules(prev => [...prev, newRule]);
  };

  const updateRule = (rule: ViolationType) => {
    setRules(prev => prev.map(r => r.id === rule.id ? rule : r));
  };

  const deleteRule = (id: string) => {
    setRules(prev => prev.filter(r => r.id !== id));
  };

  const addUser = (user: Omit<User, 'id'>) => {
    const newUser: User = {
      ...user,
      id: `u_${Date.now()}`
    };
    setUsers(prev => [...prev, newUser]);
  };

  const updateUser = (user: User) => {
    setUsers(prev => prev.map(u => u.id === user.id ? user : u));
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  return (
    <StoreContext.Provider value={{
      students, records, rules, users, currentUser, login, logout, 
      addRecord, updateRecord, deleteRecord, 
      addStudent, updateStudent, deleteStudent, 
      addRule, updateRule, deleteRule,
      addUser, updateUser, deleteUser
    }}>
      {children}
    </StoreContext.Provider>
  );
};
