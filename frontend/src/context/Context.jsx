import { createContext, useContext, useState, useEffect } from "react";

export const AppContext = createContext();

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2, 6);

const loadFromStorage = (key, defaultValue) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
};

export const AppProvider = ({ children }) => {
  const [groups, setGroups] = useState(() => loadFromStorage('crm_groups', []));
  const [students, setStudents] = useState(() => loadFromStorage('crm_students', []));
  const [attendance, setAttendance] = useState(() => loadFromStorage('crm_attendance', []));
  const [payments, setPayments] = useState(() => loadFromStorage('crm_payments', []));

  useEffect(() => { localStorage.setItem('crm_groups', JSON.stringify(groups)); }, [groups]);
  useEffect(() => { localStorage.setItem('crm_students', JSON.stringify(students)); }, [students]);
  useEffect(() => { localStorage.setItem('crm_attendance', JSON.stringify(attendance)); }, [attendance]);
  useEffect(() => { localStorage.setItem('crm_payments', JSON.stringify(payments)); }, [payments]);

  const addGroup = (group) => setGroups(prev => [...prev, { ...group, id: generateId() }]);
  const updateGroup = (id, data) => setGroups(prev => prev.map(g => g.id === id ? { ...g, ...data } : g));
  const deleteGroup = (id) => {
    setGroups(prev => prev.filter(g => g.id !== id));
    setStudents(prev => prev.filter(s => s.groupId !== id));
    setAttendance(prev => prev.filter(a => a.groupId !== id));
    setPayments(prev => prev.filter(p => p.groupId !== id));
  };

  const addStudent = (student) => setStudents(prev => [...prev, {
    ...student,
    id: generateId(),
    isActive: true,
    joinDate: new Date().toISOString().split('T')[0],
  }]);
  const updateStudent = (id, data) => setStudents(prev => prev.map(s => s.id === id ? { ...s, ...data } : s));
  const deleteStudent = (id) => {
    setStudents(prev => prev.filter(s => s.id !== id));
    setAttendance(prev => prev.filter(a => a.studentId !== id));
    setPayments(prev => prev.filter(p => p.studentId !== id));
  };

  const saveAttendance = (groupId, date, records) => {
    setAttendance(prev => {
      const filtered = prev.filter(a => !(a.groupId === groupId && a.date === date));
      return [...filtered, ...records.map(r => ({ ...r, id: generateId(), groupId, date }))];
    });
  };
  const getAttendance = (groupId, date) => attendance.filter(a => a.groupId === groupId && a.date === date);

  const setPaymentStatus = (studentId, groupId, month, isPaid, amount) => {
    setPayments(prev => {
      const existing = prev.find(p => p.studentId === studentId && p.groupId === groupId && p.month === month);
      if (existing) {
        return prev.map(p =>
          p.studentId === studentId && p.groupId === groupId && p.month === month
            ? { ...p, isPaid, paidDate: isPaid ? new Date().toISOString().split('T')[0] : null }
            : p
        );
      }
      return [...prev, {
        id: generateId(),
        studentId, groupId, month, amount, isPaid,
        paidDate: isPaid ? new Date().toISOString().split('T')[0] : null,
      }];
    });
  };

  return (
    <AppContext.Provider value={{
      groups, students, attendance, payments,
      addGroup, updateGroup, deleteGroup,
      addStudent, updateStudent, deleteStudent,
      saveAttendance, getAttendance,
      setPaymentStatus,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
