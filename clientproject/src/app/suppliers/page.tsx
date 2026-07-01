'use client'

import { useEffect, useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';

type Supplier = {
    supplier_id: number;
    company_name: string;
    contact_phone: string;
    contact_email: string;
};

export default function SupplierManagementPage() {
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [form, setForm] = useState({ company_name: '', contact_phone: '', contact_email: '' });
    const [errors, setErrors] = useState({ company_name: '', contact_phone: '', contact_email: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageInput, setPageInput] = useState('');

    const [editingId, setEditingId] = useState<number | null>(null);
    const [editForm, setEditForm] = useState({ company_name: '', contact_phone: '', contact_email: '' });
    const [editErrors, setEditErrors] = useState({ company_name: '', contact_phone: '', contact_email: '' });

    const [filteredSuppliers, setFilteredSuppliers] = useState<Supplier[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchError, setSearchError] = useState<string>('');

    const pageSize = 5;

    useEffect(() => {
        let filtered = [...suppliers];
        if (searchQuery) {
            filtered = filtered.filter(suppliers =>
                suppliers.company_name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        setFilteredSuppliers(filtered);
        setCurrentPage(1);
    }, [searchQuery, suppliers]);

    const totalPages = Math.max(1, Math.ceil(filteredSuppliers.length / pageSize));
    const currentPageSuppliers = filteredSuppliers.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    useEffect(() => {
        const currentTotalPages = Math.max(1, Math.ceil(filteredSuppliers.length / pageSize));
        if (currentPage > currentTotalPages) {
            setCurrentPage(currentTotalPages);
        }
    }, [filteredSuppliers, currentPage, pageSize]);

    useEffect(() => {
        axiosInstance.get('/suppliers')
            .then(res => setSuppliers(res.data))
            .catch(() => alert('Ошибка при загрузке поставщиков'));
    }, []);

    const validators = {
        company_name: (value: string) => {
            if (!value) return 'Название обязательно';
            if (value.length < 2 || value.length > 20) return 'От 2 до 20 символов';
            if (!/^[a-zA-Z0-9а-яА-ЯёЁ_-]+$/.test(value)) return 'Только латиница, кириллица, цифры, "_" и "-"';
            if (suppliers.some(s => s.company_name.toLowerCase() === value.toLowerCase())) return 'Поставщик с таким названием уже существует';
            return '';
        },
        contact_phone: (value: string) => {
            if (!value) return 'Телефон обязателен';
            if (!/^\+?[1-9][0-9]{7,14}$/.test(value)) return 'Неверный формат телефона';
            if (suppliers.some(s => s.contact_phone.toLowerCase() === value.toLowerCase())) return 'Поставщик с таким номером телефона уже существует';
            return '';
        },
        contact_email: (value: string) => {
            if (!value) return 'Email обязателен';
            if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)) return 'Неверный формат email';
            if (suppliers.some(s => s.contact_email.toLowerCase() === value.toLowerCase())) return 'Поставщик с таким email уже существует';
            return '';
        }
    };

    const handleChange = (field: keyof typeof form, value: string) => {
        setForm(prev => ({ ...prev, [field]: value }));
        setErrors(prev => ({ ...prev, [field]: validators[field](value) }));
    };

    const hasErrors = Object.values(errors).some(e => e) || Object.values(form).some(v => !v);

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            const res = await axiosInstance.post('/suppliers', form);
            setSuppliers(prev => [...prev, res.data]);
            setForm({ company_name: '', contact_phone: '', contact_email: '' });
            setErrors({ company_name: '', contact_phone: '', contact_email: '' });
            alert(`Поставщик "${form.company_name}" успешно добавлен`);
        } catch (error: any) {
                alert('Ошибка при добавлении поставщика');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (company_name: string) => {
        if (!confirm('Вы уверены, что хотите удалить данного поставщика?')) return;

        try {
            await axiosInstance.delete(`/suppliers/${company_name}`);
            setSuppliers((prev) => {
                const updated = prev.filter((s) => s.company_name !== company_name);

                const newPageCount = Math.ceil(updated.length / pageSize) || 1;

                if (currentPage > newPageCount) {
                    setCurrentPage(newPageCount);
                }

                return updated;
            });
            alert(`Поставщик с названием компании ${company_name} удалён успешно`)
        } catch (err) {
            alert('Ошибка при удалении поставщика');
        }
    };

    const validateSearchInput = (value: string): string => {
        const pattern = /^[a-zA-Z0-9а-яА-ЯёЁ_-]*$/;
        if (!pattern.test(value)) {
            return 'Допустимы только латиница, кириллица, цифры, "_" и "-"';
        }
        return '';
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        const error = validateSearchInput(value);
        setSearchError(error);

        if (!error) {
            setSearchQuery(value);
        }
    };

    const resetSearch = () => {
        setSearchQuery('');
    };

    return (
        <div className="space-y-6 m-4">
            <h2 className="text-xl font-bold mb-3">Список поставщиков</h2>
            <div className="mb-4 flex flex-row items-center">
                <h2 className="text-lg font-semibold mr-3">Поиск по названию</h2>
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        placeholder="Название"
                        className={`border px-2 py-1 rounded w-full max-w-md ${searchError ? 'border-red-500' : 'border-gray-300'}`}
                        value={searchQuery}
                        onChange={handleSearchChange}
                    />
                    {searchQuery && (
                        <button
                            onClick={resetSearch}
                            className="p-2 text-gray-500 hover:text-gray-700"
                            title="Очистить поиск"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>
                {searchError && (
                    <p className="text-red-600 text-sm mt-1 ml-3">{searchError}</p>
                )}
            </div>
            <table className="w-full border">
                <thead>
                <tr className="bg-gray-100">
                    <th className="p-2 border">Уникальный идентификатор</th>
                    <th className="p-2 border">Название</th>
                    <th className="p-2 border">Телефон</th>
                    <th className="p-2 border">Email</th>
                    <th className="border p-2 bg-gray-100">Действия</th>
                </tr>
                </thead>
                <tbody>
                {currentPageSuppliers.map((s) => (
                    <tr key={s.supplier_id}>
                        <td className="p-2 border">{s.supplier_id}</td>
                        <td className="p-2 border">{s.company_name}</td>
                        <td className="p-2 border">{s.contact_phone}</td>
                        <td className="p-2 border">{s.contact_email}</td>
                        <td className="border p-2 flex-row">
                            <button
                                onClick={() => handleDelete(s.company_name)}
                                className="text-red-600 hover:underline"
                            >
                                Удалить
                            </button>
                            <button
                                className="text-blue-600 hover:underline ml-2"
                                onClick={() => {
                                    setEditingId(s.supplier_id);
                                    setEditForm({company_name: s.company_name ,contact_phone: s.contact_phone, contact_email: s.contact_email });
                                    setEditErrors({company_name: '' , contact_phone: '', contact_email: '' });
                                }}
                            >
                                Редактировать
                            </button>
                        </td>
                    </tr>
                ))}
                {Array.from({ length: pageSize - currentPageSuppliers.length }).map((_, idx) => (
                    <tr key={`empty-${idx}`}>
                        <td className="p-2 border h-[45px]">&nbsp;</td>
                        <td className="p-2 border"></td>
                        <td className="p-2 border"></td>
                        <td className="p-2 border"></td>
                        <td className="p-2 border"></td>
                    </tr>
                ))}
                </tbody>
            </table>

            <div className="flex justify-center items-center gap-4 mt-4">
                <button
                    onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 border rounded disabled:opacity-50"
                >
                    Назад
                </button>

                <span>Страница {currentPage} из {totalPages}</span>

                <button
                    onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 border rounded disabled:opacity-50"
                >
                    Вперёд
                </button>

                <input
                    type="number"
                    min="1"
                    max={totalPages}
                    value={pageInput}
                    onChange={e => setPageInput(e.target.value)}
                    onKeyDown={e => {
                        if (e.key === '.' || e.key === ',' || e.key === 'e' || e.key === '+' || e.key === '-') {
                            e.preventDefault();
                        }
                        if (e.key === 'Enter') {
                            const num = parseInt(pageInput);
                            if (!isNaN(num) && num >= 1 && num <= totalPages) {
                                setCurrentPage(num);
                                setPageInput('');
                            }
                        }
                    }}
                    placeholder="№ страницы"
                    className="w-40 border px-2 py-1 rounded"
                />

                <button
                    onClick={() => {
                        const num = parseInt(pageInput);
                        if (!isNaN(num) && num >= 1 && num <= totalPages) {
                            setCurrentPage(num);
                            setPageInput('');
                        }
                    }}
                    className="px-3 py-1 border rounded bg-blue-500 text-white hover:bg-blue-600"
                >
                    Перейти
                </button>
            </div>

            {editingId && (
                <div className="mt-6 border-t pt-4 border-b pb-4">
                    <h3 className="text-xl font-bold">Редактировать поставщика</h3>
                    <p className="mb-2 text-gray-700">Название компании: {suppliers.find(s => s.supplier_id === editingId)?.company_name}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {['company_name', 'contact_phone', 'contact_email'].map((field) => (
                            <div key={field}>
                                <input
                                    type="text"
                                    placeholder={
                                        field === 'company_name' ? 'Название' :
                                            field === 'contact_phone' ? 'Телефон' : 'Email'
                                    }
                                    value={editForm[field as keyof typeof editForm]}
                                    onChange={e => {
                                        const val = e.target.value;
                                        setEditForm(prev => ({ ...prev, [field]: val }));
                                        setEditErrors(prev => ({
                                            ...prev,
                                            [field]: validators[field as keyof typeof validators](val),
                                        }));
                                    }}
                                    className={`border p-2 rounded w-full ${editErrors[field as keyof typeof editErrors] ? 'border-red-500' : ''}`}
                                />
                                <p className="text-red-500 text-sm h-1">{editErrors[field as keyof typeof editErrors]}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 flex gap-4">
                        <button
                            onClick={async () => {
                                try {
                                    await axiosInstance.patch(`/suppliers/${editingId}`, editForm);
                                    setSuppliers(prev =>
                                        prev.map(s => s.supplier_id === editingId ? { ...s, ...editForm } : s)
                                    );
                                    setEditingId(null);
                                    alert('Информация обновлена');
                                } catch {
                                    alert('Ошибка при обновлении');
                                }
                            }}
                            disabled={Object.values(editErrors).some(e => e)}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                            Сохранить
                        </button>
                        <button
                            onClick={() => setEditingId(null)}
                            className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
                        >
                            Отмена
                        </button>
                    </div>
                </div>
            )}

            <h3 className="text-xl font-bold">Добавление поставщика</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {([
                    { key: 'company_name', placeholder: 'Название' },
                    { key: 'contact_phone', placeholder: 'Телефон' },
                    { key: 'contact_email', placeholder: 'Email' },
                ] as const).map(({ key, placeholder }) => (
                    <div key={key}>
                        <input
                            type="text"
                            placeholder={placeholder}
                            value={form[key]}
                            onChange={e => handleChange(key, e.target.value)}
                            className={`border p-2 rounded w-full ${errors[key] ? 'border-red-500' : ''}`}
                        />
                        <p className="text-red-500 text-sm h-1">{errors[key]}</p>
                    </div>
                ))}
            </div>


            <button
                disabled={hasErrors || isSubmitting}
                onClick={handleSubmit}
                className={`mt-4 px-4 py-2 rounded text-white ${hasErrors ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
                Добавить поставщика
            </button>
        </div>
    );
}
