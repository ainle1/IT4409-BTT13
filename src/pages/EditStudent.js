import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './PageStyles.css';

export default function EditStudent() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [age, setAge] = useState('');
    const [stuClass, setStuClass] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        axios.get(`http://localhost:5000/api/students/${id}`)
            .then(res => {
                setName(res.data.name);
                setAge(res.data.age);
                setStuClass(res.data.class);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setError('Không tìm thấy học sinh');
                setLoading(false);
            });
    }, [id]);

    const handleUpdate = (e) => {
        e.preventDefault();
        axios.put(`http://localhost:5000/api/students/${id}`, {
            name,
            age: Number(age),
            class: stuClass
        })
            .then(res => {
                // sau khi cập nhật thành công, quay về trang danh sách
                navigate('/');
            })
            .catch(err => {
                console.error('Lỗi khi cập nhật:', err);
                setError('Cập nhật thất bại');
            });
    };

    if (loading) return <div className="container">Đang tải...</div>;
    if (error) return <div className="container">{error}</div>;

    return (
        <div className="container">
            <h2>Chỉnh sửa học sinh</h2>
            <form onSubmit={handleUpdate} className="student-form">
                <div>
                    <label>Họ tên</label><br />
                    <input value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div>
                    <label>Tuổi</label><br />
                    <input type="number" value={age} onChange={e => setAge(e.target.value)} required />
                </div>
                <div>
                    <label>Lớp</label><br />
                    <input value={stuClass} onChange={e => setStuClass(e.target.value)} required />
                </div>
                <div className="action-cell">
                    <button type="submit" className="action-btn">Lưu</button>
                    <button type="button" className="action-btn" onClick={() => navigate('/')}>Hủy</button>
                </div>
            </form>
        </div>
    );
}
