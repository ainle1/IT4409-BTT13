// src/pages/HomePage.js
import { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './PageStyles.css';

export default function HomePage() {
    const [students, setStudents] = useState([]);

    const [name, setName] = useState('');
    const [age, setAge] = useState('');
    const [stuClass, setStuClass] = useState('');

    const [searchTerm, setSearchTerm] = useState('');
    const [sortAsc, setSortAsc] = useState(true);

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = () => {
        axios.get('http://localhost:5000/api/students')
            .then(res => setStudents(res.data))
            .catch(err => console.error('Lỗi fetch:', err));
    };

    const handleAddStudent = (e) => {
        e.preventDefault();
        const newStudent = { name, age: Number(age), class: stuClass };
        axios.post('http://localhost:5000/api/students', newStudent)
            .then(res => {
                setStudents(prev => [...prev, res.data]);
                setName(''); setAge(''); setStuClass('');
            })
            .catch(err => console.error('Lỗi khi thêm:', err));
    };

    const handleDelete = (id) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa học sinh này?')) return;
        axios.delete(`http://localhost:5000/api/students/${id}`)
            .then(res => {
                setStudents(prevList => prevList.filter(s => s._id !== id));
            })
            .catch(err => {
                console.error('Lỗi khi xóa:', err);
                alert('Xóa thất bại. Vui lòng thử lại.');
            });
    };


    const filteredAndSorted = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();

        const filtered = q === ''
            ? students
            : students.filter(s => (s.name || '').toLowerCase().includes(q));

        const sorted = [...filtered].sort((a, b) => {
            const na = (a.name || '').toLowerCase();
            const nb = (b.name || '').toLowerCase();
            if (na < nb) return sortAsc ? -1 : 1;
            if (na > nb) return sortAsc ? 1 : -1;
            return 0;
        });

        return sorted;
    }, [students, searchTerm, sortAsc]);


    return (
        <div className="container">
            <h2>Danh sách học sinh</h2>

            {/* --- Form Thêm --- */}
            <div className="form-section">
                <h3>Thêm học sinh mới</h3>
                <form onSubmit={handleAddStudent} className="student-form">
                    <input placeholder="Họ tên" value={name} onChange={e => setName(e.target.value)} required />
                    <input type="number" placeholder="Tuổi" value={age} onChange={e => setAge(e.target.value)} required />
                    <input placeholder="Lớp" value={stuClass} onChange={e => setStuClass(e.target.value)} required />
                    <button type="submit">Thêm</button>
                </form>
            </div>

            {/* --- Search + Sort controls --- */}
            <div className="search-sort">
                <input
                    type="text"
                    placeholder="Tìm kiếm theo tên..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    style={{ flex: 1, padding: '6px 8px' }}
                />

                <button onClick={() => setSortAsc(prev => !prev)}>
                    Sắp xếp theo tên: {sortAsc ? 'A → Z' : 'Z → A'}
                </button>

                <button onClick={() => { setSearchTerm(''); setSortAsc(true); }}>
                    Reset
                </button>
            </div>

            {/* --- Bảng danh sách (dùng filteredAndSorted) --- */}
            {filteredAndSorted.length === 0 ? (
                <p>Không có học sinh phù hợp.</p>
            ) : (
                <table className="student-table" border="1" cellPadding="8">
                    <thead>
                        <tr style={{ textAlign: 'left' }}>
                            <th>Họ tên</th>
                            <th>Tuổi</th>
                            <th>Lớp</th>
                            <th>Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAndSorted.map(s => (
                            <tr key={s._id}>
                                <td>{s.name}</td>
                                <td>{s.age}</td>
                                <td>{s.class}</td>
                                <td className="action-cell">
                                    <Link className="action-btn" to={`/edit/${s._id}`}>Sửa</Link>
                                    <button className="action-btn delete-btn" onClick={() => handleDelete(s._id)}>Xóa</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
