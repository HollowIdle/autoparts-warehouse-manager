'use client';

import { useEffect, useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';

type Attributes = {
    name: string
}

type PartType = {
    part_type_id: number;
    name: string;
    attributes: Attributes[];
};

type NewPartType = {
    name: string;
    attributes: string[];
};

type PartTypeError = {
    message: string;
    error: string;
    statusCode: number;
}

type PartTypeResponse = NewPartType | PartTypeError;

export default function AddPartTypesPage() {
    const [existingTypes, setExistingTypes] = useState<PartType[]>([]);
    const [newTypes, setNewTypes] = useState<NewPartType[]>([]);
    const [newName, setNewName] = useState('');
    const [newAttribute, setNewAttribute] = useState('');
    const [attributes, setAttributes] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [recentlyAddedTypes, setRecentlyAddedTypes] = useState<PartTypeResponse[]>([]);
    const [newNameError, setNewNameError] = useState<string>('');
    const [newAttributeError, setNewAttributeError] = useState<string>('');

    const [filteredExistingTypes, setFilteredExistingTypes] = useState<PartType[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchError, setSearchError] = useState<string>('');


    const [pageInput, setPageInput] = useState('');
    const pageSize = 5;


    useEffect(() => {
        let filtered = [...existingTypes];
        if (searchQuery) {
            filtered = filtered.filter(type =>
                type.name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        setFilteredExistingTypes(filtered);
        setCurrentPage(1);
    }, [searchQuery, existingTypes]);

    const totalPages = Math.max(1, Math.ceil(filteredExistingTypes.length / pageSize));
    const currentPageItems = filteredExistingTypes.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    useEffect(() => {
        const currentTotalPages = Math.max(1, Math.ceil(filteredExistingTypes.length / pageSize));
        if (currentPage > currentTotalPages) {
            setCurrentPage(currentTotalPages);
        }
    }, [filteredExistingTypes, currentPage, pageSize]);

    useEffect(() => {
        axiosInstance.get<PartType[]>('/part-types').then((res) => {
            setExistingTypes(res.data);
        });
    }, []);

    useEffect(() => {
        if (recentlyAddedTypes.length > 0) {
            const timer = setTimeout(() => {
                setRecentlyAddedTypes([]);
            }, 10000);

            return () => clearTimeout(timer);
        }
    }, [recentlyAddedTypes]);

    const handleAddAttribute = () => {
        const trimmedValue = newAttribute.trim();
        const error = validateInput(trimmedValue);
        setNewAttributeError(error);

        if (error || !trimmedValue) return;

        const normalized = trimmedValue.toUpperCase();
        if (attributes.some(attr => attr.trim().toUpperCase() === normalized)) {
            setNewAttributeError('Такой атрибут уже добавлен.');
            return;
        }

        setAttributes((prev) => [...prev, trimmedValue]);
        setNewAttribute('');
        setNewAttributeError('');
    };

    const removeNewType = async (typeName: string) =>{
        if (!confirm(`Вы уверены, что хотите убрать тип "${typeName}"?`)) return;

        setNewTypes((prev) => prev.filter(nt => nt.name !== typeName));
    }

    const handleAddType = async () => {
        setRecentlyAddedTypes([]);
        const trimmedName = newName.trim();
        const nameValidationError = validateInput(trimmedName);
        setNewNameError(nameValidationError);

        if (!trimmedName || nameValidationError) {
            return;
        }

        const normalizedName = trimmedName.toUpperCase();
        if (existingTypes.some(pt => pt.name.trim().toUpperCase() === normalizedName) || newTypes.some(nt => nt.name.trim().toUpperCase() === normalizedName)) {
            setNewNameError('Такой тип уже существует или добавлен в предпросмотр.');
            return;
        }

        setNewTypes((prev) => [...prev, { name: trimmedName, attributes }]);
        setNewName('');
        setAttributes([]);
        setNewNameError('');
        setNewAttributeError('');
    };

    const handleSubmit = async () => {
        try {
            const res = await axiosInstance.post('/part-types', newTypes);
            setNewTypes([]);
            const updated = await axiosInstance.get('/part-types');
            setExistingTypes(updated.data);
            setRecentlyAddedTypes(res.data)
        } catch (e) {
            console.error(e);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Вы уверены, что хотите удалить тип автозапчасти?(Автозапчасти с этим типом так же будут удалены)')) return;

        try {
            await axiosInstance.delete(`/part-types/${id}`);
            setExistingTypes((prev) => {
                const updated = prev.filter((t) => t.part_type_id !== id);

                const newPageCount = Math.ceil(updated.length / pageSize) || 1;

                if (currentPage > newPageCount) {
                    setCurrentPage(newPageCount);
                }

                return updated;
            });
            alert('Тип запчасти удалён успешно')
        } catch (err) {
            alert('Ошибка при удалении типа запчасти');
        }
    };

    const handleCloseResults = () => {
        setRecentlyAddedTypes([]);
    };

    const validateInput = (value: string): string => {
        if (!value) return '';

        if (value.length > 30) {
            return 'Длина не должна превышать 30 символов.';
        }

        const pattern = /^[a-zA-Zа-яА-ЯёЁ\s]*$/;
        if (!pattern.test(value)) {
            return 'Допустимы только буквы кириллицы, латиницы и пробел.';
        }

        return '';
    };

    const validateSearchInput = (value: string): string => {
        const pattern = /^[a-zA-Zа-яА-ЯёЁ\s]*$/;
        if (!pattern.test(value)) {
            return 'Допустимы только буквы кириллицы, латиницы и пробел.';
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

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setNewName(value);
        setNewNameError(validateInput(value));
    };

    const handleAttributeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setNewAttribute(value);
        setNewAttributeError(validateInput(value));
    };

    const resetSearch = () => {
        setSearchQuery('');
    };

    return (
        <div className="p-4 m-0">

            <h1 className="text-xl font-bold mb-4">Существующие типы автозапчастей</h1>

            <div className="mb-4 flex flex-row items-center">
                <h2 className="text-lg font-semibold mr-3">Поиск по названию типа</h2>
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        placeholder="Название типа"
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

            <table className="w-full border-collapse mb-4">
                <thead>
                <tr>
                    <th className="border p-2 bg-gray-100">Уникальный идентификатор</th>
                    <th className="border p-2 bg-gray-100">Название</th>
                    <th className="border p-2 bg-gray-100">Атрибуты</th>
                    <th className="border p-2 bg-gray-100">Действия</th>
                </tr>
                </thead>
                <tbody>
                {currentPageItems.map((type) => (
                    <tr key={type.part_type_id}>
                        <td className="border p-2">{type.part_type_id}</td>
                        <td className="border p-2">{type.name}</td>
                        <td className="border p-2">
                            {type.attributes?.map((a) => a.name).join(', ') || '-'}
                        </td>
                        <td className="border p-2">
                            <button
                                onClick={() => handleDelete(type.part_type_id)}
                                className="text-red-600 hover:underline"
                            >
                                Удалить
                            </button>
                        </td>
                    </tr>
                ))}
                {Array.from({ length: pageSize - currentPageItems.length }).map((_, idx) => (
                    <tr key={`empty-${idx}`}>
                        <td className="p-2 border h-[45px]">&nbsp;</td>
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

            <h2 className="text-xl font-bold mb-2">Добавить новый тип автозапчасти</h2>
            <div className="mb-4">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">

                    <div className="flex-1">
                        <input
                            type="text"
                            placeholder="Название типа"
                            value={newName}
                            onChange={handleNameChange}
                            className={`border p-2 rounded w-full ${newNameError ? 'border-red-500' : 'border-gray-300'}`}
                            maxLength={31}
                        />
                        {newNameError && (
                            <p className="text-red-600 text-sm mt-1">{newNameError}</p>
                        )}
                    </div>

                    <div className="flex-1 flex items-start gap-2">
                        <div className="flex-grow">
                            <input
                                type="text"
                                placeholder="Атрибут"
                                value={newAttribute}
                                onChange={handleAttributeChange}
                                className={`border p-2 rounded w-full ${newAttributeError ? 'border-red-500' : 'border-gray-300'}`}
                                maxLength={31}
                            />
                            {newAttributeError && (
                                <p className="text-red-600 text-sm mt-1">{newAttributeError}</p>
                            )}
                        </div>
                        <button
                            onClick={handleAddAttribute}
                            disabled={!newAttribute.trim() || !!newAttributeError}
                            className={`px-5 py-2 rounded text-white whitespace-nowrap ${
                                !newAttribute.trim() || !!newAttributeError
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-blue-600 hover:bg-blue-700'
                            }`}
                        >
                            Добавить атрибут
                        </button>
                    </div>
                </div>
            </div>

            <div className="mb-4 flex flex-wrap">
                {attributes.map((attr) => (
                    <span
                        key={attr}
                        className="inline-block bg-gray-200 text-sm rounded px-2 py-1 mr-2 mb-2 cursor-pointer hover:bg-red-300 transition"
                        onClick={() => setAttributes(attributes.filter(a => a !== attr))}
                        title="Нажмите, чтобы удалить"
                    >
                    {attr} &times;
                    </span>
                ))}
            </div>
            <button
                onClick={handleAddType}
                disabled={!newName.trim() || !!newNameError || attributes.length === 0 }
                className="mb-6 px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Добавить тип
            </button>

            {newTypes.length > 0 && (
                <>
                    <h3 className="text-xl font-bold mb-2">Предпросмотр перед отправкой</h3>
                    <table className="w-full border-collapse mb-4">
                        <thead>
                        <tr>
                            <th className="border p-2 bg-gray-100">Название</th>
                            <th className="border p-2 bg-gray-100">Атрибуты</th>
                            <th className="border p-2 bg-gray-100">Действия</th>
                        </tr>
                        </thead>
                        <tbody>
                        {newTypes.map((type, i) => (
                            <tr key={i}>
                                <td className="border p-2">{type.name}</td>
                                <td className="border p-2">{type.attributes.join(', ')}</td>
                                <td className="border p-2">
                                    <button
                                        onClick={() => removeNewType(type.name)}
                                        className="text-red-600 hover:underline"
                                    >
                                        Убрать
                                    </button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                    <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 text-white rounded">
                        Отправить
                    </button>
                </>
            )}
            {recentlyAddedTypes.length > 0 && (
                <div className="relative mt-4 mb-4 border rounded p-4 shadow">
                    <button
                        onClick={handleCloseResults}
                        className="absolute top-2 right-2 text-gray-600 hover:text-red-600 font-bold text-xl leading-none"
                        aria-label="Закрыть"
                    >
                        ×
                    </button>

                    <h3 className="text-xl font-bold mb-2">Результаты добавления:</h3>

                    <table className="w-full border-collapse">
                        <thead>
                        <tr>
                            <th className="border p-2">Название</th>
                            <th className="border p-2">Атрибуты</th>
                            <th className="border p-2">Статус</th>
                            <th className="border p-2">Сообщение</th>
                        </tr>
                        </thead>
                        <tbody>
                        {recentlyAddedTypes.map((r, idx) => (
                            <tr key={'name' in r ? `${r.name}-${idx}` : `error-${idx}`}>
                                <td className="border p-2">{'name' in r ? r.name : 'Ошибка'}</td>
                                <td className="border p-2">{'attributes' in r ? r.attributes.join(', ') : '-'}</td>
                                <td className="border p-2">
                                    {'statusCode' in r ? 'Ошибка' : 'Успех'}
                                </td>
                                <td className="border p-2" style={{color: 'statusCode' in r ? 'red' : 'green',borderColor: 'gray'}}>
                                    {'message' in r ? r.message : 'Успешно'}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}


        </div>
    );
}
