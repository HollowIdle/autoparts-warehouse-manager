'use client'

import {random} from "nanoid";

type User = {
    login: string,
    name: string,
    surname: string,
    post: string,
    numberOfEmploymentContract: string,
    role: string
}

import { useEffect, useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';

export default function UserManagementPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageInput, setPageInput] = useState('');

    const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchError, setSearchError] = useState<string>('');

    const pageSize = 5;

    useEffect(() => {
        let filtered = [...users];
        if (searchQuery) {
            filtered = filtered.filter(user =>
                user.numberOfEmploymentContract.includes(searchQuery)
            );
        }
        setFilteredUsers(filtered);
        setCurrentPage(1);
    }, [searchQuery, users]);

    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
    const currentPageUsers = filteredUsers.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    useEffect(() => {
        const currentTotalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
        if (currentPage > currentTotalPages) {
            setCurrentPage(currentTotalPages);
        }
    }, [filteredUsers, currentPage, pageSize]);

    const [form, setForm] = useState({
        login: '',
        password: '',
        name: '',
        surname: '',
        post: 'кассир',
        numberOfEmploymentContract: '',
        role: 'worker'
    });

    const [errors, setErrors] = useState({
        login: '',
        password: '',
        name: '',
        surname: '',
        numberOfEmploymentContract: '',
    });

    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        axiosInstance.get('/users').then(res => setUsers(res.data));
    }, []);

    const validators = {
        login: (value: string) => {
            if (!value) return 'Логин обязателен';
            if (value.length > 20) return 'Не более 20 символов';
            if(value.length < 4) return 'Не менее 4 символов';
            if (!/^[a-zA-Z0-9_-]+$/.test(value)) return 'Только латиница, цифры, "_" и "-"';
            if (users.some(u => u.login === value)) return 'Пользователь с таким логином уже существует';
            return '';
        },
        password: (value: string) => {
            if (!value) return 'Пароль обязателен';
            if (value.length > 20) return 'Не более 20 символов';
            if(value.length < 6) return 'Не менее 6 символов';
            if (/^[а-яА-ЯёЁ]+$/.test(value)) return 'Кириллица не разрешена';
            return '';
        },
        name: (value: string) => {
            if (!value) return 'Имя обязательно';
            if (value.length > 20) return 'Не более 20 символов';
            if(value.length < 2) return 'Не менее 2 символов';
            if (!/^[a-zA-Zа-яА-ЯёЁ]+$/.test(value)) return 'Только буквы (латиница/кириллица)';
            return '';
        },
        surname: (value: string) => {
            if (!value) return 'Фамилия обязательна';
            if (value.length > 40) return 'Не более 40 символов';
            if(value.length < 2) return 'Не менее 2 символов';
            if (!/^[a-zA-Zа-яА-ЯёЁ_]+$/.test(value)) return 'Буквы (латиница/кириллица), "-"';
            return '';
        },
        numberOfEmploymentContract: (value: string) => {
            if (!value) return 'Номер обязателен';
            if (value.length > 40) return 'Не более 40 символов';
            if(value.length < 5) return 'Не менее 5 символов';
            if (!/^[a-zA-Z0-9-]+$/.test(value)) return 'Только латиница, цифры и "-"';
            if (users.some(u => u.numberOfEmploymentContract === value)) return 'Пользователь с таким номером контракта уже существует';
            return '';
        },
    };

    type ValidatedFields = keyof typeof validators;

    const handleChange = (field: keyof typeof form, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));

        if ((field as ValidatedFields) in validators) {
            setErrors((prev) => ({
                ...prev,
                [field as ValidatedFields]: validators[field as ValidatedFields](value),
            }));
        }
    };

    const hasErrors = Object.values(errors).some((e) => e) || Object.values(form).some((v) => !v);

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            const res = await axiosInstance.post('/auth/signup', form);
            setUsers((prev) => [...prev, res.data]);
            setForm({
                login: '',
                password: '',
                name: '',
                surname: '',
                post: 'кассир',
                numberOfEmploymentContract: '',
                role: 'worker'
            });
            setErrors({
                login: '',
                password: '',
                name: '',
                surname: '',
                numberOfEmploymentContract: '',
            });
            alert(`Пользователь с логином ${form.login.toString()} успешно добавлен`)
            const updated = await axiosInstance.get('/users');
            setUsers(updated.data);
        } catch (e) {
            alert('Ошибка при добавлении пользователя');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (login: string) => {
        if (!confirm('Вы уверены, что хотите удалить данного пользователя?')) return;

        try {
            await axiosInstance.delete(`/users/${login}`);
            setUsers((prev) => {
                const updated = prev.filter((u) => u.login !== login);

                const newPageCount = Math.ceil(updated.length / pageSize) || 1;

                if (currentPage > newPageCount) {
                    setCurrentPage(newPageCount);
                }

                return updated;
            });
            alert(`Пользователь с логином ${login} удалён успешно`)
        } catch (err) {
            alert('Ошибка при удалении пользователя');
        }
    };

    const validateSearchInput = (value: string): string => {
        const pattern = /^[a-zA-Z0-9-]*$/;
        if (!pattern.test(value)) {
            return 'Допустимы только буквы латиницы, цифры и "-".';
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
            <h2 className="text-xl font-bold mb-3">Существующие пользователи</h2>
            <div className="mb-4 flex flex-row items-center">
                <h2 className="text-lg font-semibold mr-3">Поиск по номеру контракта</h2>
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        placeholder="Номер контракта"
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
                    <th className="p-2 border">Логин</th>
                    <th className="p-2 border">Имя</th>
                    <th className="p-2 border">Фамилия</th>
                    <th className="p-2 border">Пост</th>
                    <th className="p-2 border">Номер контракта</th>
                    <th className="p-2 border">Роль</th>
                    <th className="border p-2 bg-gray-100">Действия</th>
                </tr>
                </thead>
                <tbody>
                {currentPageUsers.map((user) => (
                    <tr key={random(1) as unknown as number}>
                        <td className="p-2 border">{user.login}</td>
                        <td className="p-2 border">{user.name}</td>
                        <td className="p-2 border">{user.surname}</td>
                        <td className="p-2 border">{user.post}</td>
                        <td className="p-2 border">{user.numberOfEmploymentContract}</td>
                        <td className="p-2 border">{user.role}</td>
                        {user.role !== 'admin' &&
                            <td className="border p-2">
                            <button
                                onClick={() => handleDelete(user.login)}
                                className="text-red-600 hover:underline"
                            >
                                Удалить
                            </button>
                        </td>}
                    </tr>
                ))}
                {Array.from({ length: pageSize - currentPageUsers.length }).map((_, idx) => (
                    <tr key={`empty-${idx}`}>
                        <td className="p-2 border h-[45px]">&nbsp;</td>
                        <td className="p-2 border"></td>
                        <td className="p-2 border"></td>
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



            <h3 className="text-xl font-bold">Добавление пользователя</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                    { label: 'Логин', field: 'login', type: 'text' },
                    { label: 'Пароль', field: 'password', type: 'text' },
                    { label: 'Имя', field: 'name', type: 'text' },
                    { label: 'Фамилия', field: 'surname', type: 'text' },
                    { label: 'Номер контракта', field: 'numberOfEmploymentContract', type: 'text' },
                ].map(({ label, field, type }) => (
                    <div key={field}>
                        <input
                            type={type}
                            id={field}
                            placeholder={label}
                            value={form[field as keyof typeof form]}
                            onChange={(e) => handleChange(field as keyof typeof form, e.target.value)}
                            className={`border p-2 rounded w-full ${errors[field as keyof typeof errors] ? 'border-red-500' : ''}`}
                        />
                            <p className="text-red-500 text-sm h-1">{errors[field as keyof typeof errors]}</p>
                    </div>
                ))}

                <div>
                    <select
                        value={form.post}
                        onChange={(e) => handleChange('post', e.target.value)}
                        className="border p-2 rounded w-full h-11.5"
                    >
                        <option value="кассир">Кассир</option>
                        <option value="работник склада">Работник склада</option>
                    </select>
                </div>
            </div>

            <button
                disabled={hasErrors || isSubmitting}
                onClick={handleSubmit}
                className={`mt-4 px-4 py-2 rounded text-white ${hasErrors ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
                Добавить пользователя
            </button>
        </div>
    );
}

