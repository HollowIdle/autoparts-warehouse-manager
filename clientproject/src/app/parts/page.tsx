'use client'

import { useEffect, useState } from 'react'
import axiosInstance from "../../utils/axiosInstance";
import TypeSelector from '../../components/TypeSelector'
import SupplierSelector from '../../components/SupplierSelector'
import { Dialog } from '@headlessui/react'

interface Part {
    part_id: number
    name: string
    partType: string
    price: number
    quantity: number
    supplier: string
    part_number: string
    description: string
    attributes: Record<string, string>
}

interface User {
    user_id: number;
    post: string;
}


export default function PartsPage() {
    const [parts, setParts] = useState<Part[]>([])
    const [filtered, setFiltered] = useState<Part[]>([])
    const [selected, setSelected] = useState<Part | null>(null)

    const [user, setUser] = useState<User | null>(null);

    const [partTypes, setPartTypes] = useState<string[]>([])
    const [suppliers, setSuppliers] = useState<string[]>([])

    const [currentPage, setCurrentPage] = useState(1)
    const [pageInput, setPageInput] = useState('')

    const pageSize = 5
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
    const currentPageParts = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

    const [sellDialogOpen, setSellDialogOpen] = useState(false);
    const [sellQuantity, setSellQuantity] = useState(1);
    const [partToSell, setPartToSell] = useState<Part | null>(null);

    const [operationType, setOperationType] = useState<'sale' | 'removal'>('sale');

    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;
        setUser(user);
        setIsAdmin(user?.role === 'admin');
    }, []);

    const [filters, setFilters] = useState({
        type: '',
        supplier: '',
        minPrice: '',
        maxPrice: '',
        inStock: false,
        part_number: ''
    })

    const resetFilters = () => {
        setFilters(f => ({
            ...f,
            type: '',
            supplier: '',
            minPrice: '',
            maxPrice: '',
            inStock: false
        }));
    };

    const resetSearch = () => {
        setFilters(f => ({
            ...f,
            part_number: ''
        }));
    };

    useEffect(() => {
        axiosInstance.get('/part-types').then(res => {
            setPartTypes(res.data.map((t: any) => t.name))
        })
        axiosInstance.get('/suppliers').then(res => {
            setSuppliers(res.data.map((s: any) => s.company_name))
        })
    }, [])

    useEffect(() => {
        axiosInstance.get('/parts').then(res => {
            setParts(res.data)
            setFiltered(res.data)
            setCurrentPage(1)
        })
    }, [])

    useEffect(() => {
        let f = [...parts]

        if (filters.type) f = f.filter(p => p.partType === filters.type)
        if (filters.supplier) f = f.filter(p => p.supplier === filters.supplier)
        if (filters.minPrice) f = f.filter(p => p.price >= Number(filters.minPrice))
        if (filters.maxPrice) f = f.filter(p => p.price <= Number(filters.maxPrice))
        if (filters.inStock) f = f.filter(p => p.quantity > 0)
        if (filters.part_number) f = f.filter(p =>
            p.part_number.toLowerCase().includes(filters.part_number.toLowerCase())
        )

        setFiltered(f)
        setCurrentPage(1)
    }, [filters, parts])

    const handleDescriptionChange = (value: string) => {
        if (!selected) return
        setSelected({
            ...selected,
            description: value,
        })
    }

    const handleSaveDescription = async () => {
        if (!selected) return
        try {
            await axiosInstance.patch(`/parts/${selected.part_id}/description`, {
                description: selected.description,
            })
            alert('Описание сохранено')

            const res = await axiosInstance.get('/parts')
            setParts(prev =>
                prev.map(p => p.part_id === selected.part_id ? { ...p, description: selected.description } : p)
            )
            setFiltered(res.data)

            setSelected(null)
        } catch (err) {
            alert('Ошибка при сохранении')
        }
    }

    const handleDelete = async (part_number: string, part_type_name: string, supplier_name: string) => {
        if (!confirm(`Вы уверены, что хотите удалить запись "${part_number}" - ${part_type_name}? (Поставщик ${supplier_name})`)) return;

        try {
            await axiosInstance.delete(`/parts/${part_number}/${part_type_name}/${supplier_name}`);

            setParts(prev => {
                const updated = prev.filter(p =>
                    !(
                        p.part_number === part_number &&
                        p.partType === part_type_name &&
                        p.supplier === supplier_name
                    )
                );

                setFiltered(updated);

                const newPageCount = Math.ceil(updated.length / pageSize) || 1;
                if (currentPage > newPageCount) {
                    setCurrentPage(newPageCount);
                }

                return updated;
            });

            alert(`Автозапчасть "${part_number}" (тип: ${part_type_name}) успешно удалена (Поставщик ${supplier_name})`);
        } catch (err) {
            alert('Ошибка при удалении запчасти');
            console.error(err);
        }
    };

    const handleTransaction = async (partId: number, quantity: number, supplier:string) => {
        if (!user || !partToSell) return;

        try {
            await axiosInstance.post('/transactions', {
                part_id: partId,
                user_id: user.user_id,
                quantity: quantity,
                operation_type: operationType
            });

            setParts(prev => {
                const updated = prev.map(p =>
                    p.part_id === partId ? { ...p, quantity: p.quantity - quantity } : p
                );
                setFiltered(updated);
                return updated;
            });

            setSellDialogOpen(false);
            alert(
                operationType === 'sale'
                    ? `Продажа ${partToSell.name} (${quantity} шт.) успешно оформлена!(Поставщик: ${supplier})`
                    : `Списание ${partToSell.name} (${quantity} шт.) успешно оформлено!(Поставщик: ${supplier})`
            );
        } catch (err) {
            alert(
                operationType === 'sale'
                    ? 'Ошибка при оформлении продажи'
                    : 'Ошибка при списании товара'
            );
            console.error(err);
        }
    };

    return (
        <div className="m-4">
            <h2 className="text-xl font-bold mb-4">Список автозапчастей</h2>
            {!isAdmin &&
                <div className="flex gap-4 mb-4 h-11.5 ">
                    <h2 className="text-xl font-bold mt-2">Фильтры</h2>
                    <TypeSelector
                        value={filters.type}
                        onChange={val => setFilters(f => ({ ...f, type: val }))}
                    />
                    <SupplierSelector
                        value={filters.supplier}
                        onChange={val => setFilters(f => ({ ...f, supplier: val }))}
                    />
                    <input
                        type="number"
                        id="priceFrom"
                        placeholder="Цена от (руб.)"
                        className="border p-2"
                        value={filters.minPrice}
                        min="0"
                        onChange={e => setFilters(f => ({
                            ...f,
                            minPrice: e.target.value
                        }))}
                    />

                    <input
                        type="number"
                        id="priceTo"
                        placeholder="Цена до (руб.)"
                        className="border p-2"
                        value={filters.maxPrice}
                        min="0"
                        onChange={e => setFilters(f => ({
                            ...f,
                            maxPrice: e.target.value
                        }))}
                    />
                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={filters.inStock}
                            onChange={e => setFilters(f => ({ ...f, inStock: e.target.checked }))}
                        />
                        В наличии
                    </label>
                    <button
                        onClick={resetFilters}
                        className="border rounded p-2 bg-blue-600 text-white hover:bg-red-600 transition flex items-center gap-1"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Сбросить фильтры
                    </button>
                </div>
            }

            <div className="mb-4 flex flex-row items-center">
                <h1 className="text-xl font-bold mr-5">Поиск по артикулу</h1>
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        placeholder="Артикул"
                        id="searchField"
                        className="border px-2 py-1 rounded w-full max-w-50"
                        value={filters.part_number}
                        onChange={e => {
                                    const inputValue = e.target.value;
                                    const filteredValue = inputValue.replace(/[^a-zA-Z0-9-]/g, '');
                                    setFilters(f => ({ ...f, part_number: filteredValue.toUpperCase() }));
                        }}
                    />
                    {filters.part_number && (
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
            </div>

            <table className="w-full border-collapse mb-4">
                <thead>
                <tr className="bg-gray-100">
                    <th className="border p-2 max-w-50">Название</th>
                    <th className="border p-2">Артикул</th>
                    <th className="border p-2">Цена</th>
                    <th className="border p-2">Кол-во</th>
                    <th className="border p-2">Тип автозапчасти</th>
                    <th className="border p-2">Поставщик</th>
                    <th className="border p-2 max-w-25">Описание</th>
                    <th className="border p-2">Действия</th>
                </tr>
                </thead>
                <tbody>
                {currentPageParts.map(p => (
                    <tr key={p.part_id}>
                        <td className="border p-2">{p.name}</td>
                        <td className="border p-2">{p.part_number}</td>
                        <td className="border p-2">{p.price} BYN</td>
                        <td className="border p-2">{p.quantity}</td>
                        <td className="border p-2">{p.partType}</td>
                        <td className="border p-2">{p.supplier}</td>
                        <td className="border p-2">{p.description.slice(0, 10)}{p.description.length > 10 ? '…' : ''}</td>
                        <td className="border p-2 flex-row">
                            <div className="flex flex-row gap-1 flex-wrap">
                                <button
                                    onClick={() => setSelected(p)}
                                    className="text-blue-600 hover:underline"
                                >
                                    Подробнее
                                </button>
                                {!isAdmin && (
                                    <button
                                        onClick={() => {
                                            setPartToSell(p);
                                            setSellQuantity(1);
                                            setOperationType('sale');
                                            setSellDialogOpen(true);
                                        }}
                                        className="text-green-600 hover:underline disabled:text-gray-600 disabled:hover:no-underline"
                                        disabled={p.quantity === 0}
                                    >
                                        Продать
                                    </button>
                                )}
                                {isAdmin && (
                                    <button
                                        onClick={() => {
                                            setPartToSell(p);
                                            setSellQuantity(1);
                                            setOperationType('removal');
                                            setSellDialogOpen(true);
                                        }}
                                        className="text-green-600 hover:underline disabled:text-gray-600 disabled:hover:no-underline"
                                        disabled={p.quantity === 0}
                                    >
                                        Списать
                                    </button>
                                )}
                                {isAdmin &&
                                    <button
                                        onClick={() => handleDelete(p.part_number,p.partType,p.supplier)}
                                        className="text-red-600 hover:underline"
                                    >
                                        Удалить
                                    </button>
                                }
                            </div>
                        </td>
                    </tr>
                ))}
                {Array.from({ length: pageSize - currentPageParts.length }).map((_, idx) => (
                    <tr key={`empty-${idx}`}>
                        <td className="border p-2 h-[45px]">&nbsp;</td>
                        <td className="border p-2"></td>
                        <td className="border p-2"></td>
                        <td className="border p-2"></td>
                        <td className="border p-2"></td>
                        <td className="border p-2"></td>
                        <td className="border p-2"></td>
                        <td className="border p-2"></td>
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

            <Dialog open={!!selected} onClose={() => setSelected(null)} className="relative z-50">
                <div className="fixed inset-0 bg-black/30" />
                <div className="fixed inset-0 flex items-center justify-center p-4">
                    <Dialog.Panel className="bg-white rounded-xl shadow p-6 w-full max-w-xl  max-h-180 overflow-y-auto">
                        <Dialog.Title className="text-xl font-bold mb-4">
                            {selected?.name}
                        </Dialog.Title>

                        <div className="mb-2">Тип запчасти: {selected?.partType}</div>
                        <div className="mb-2">Поставщик: {selected?.supplier}</div>
                        <div className="mb-2">Артикул: {selected?.part_number}</div>
                        <div className="mb-2">Цена: {selected?.price} BYN</div>
                        <div className="mb-2">Кол-во: {selected?.quantity}</div>

                        <h4 className="mt-4 font-semibold">Атрибуты:</h4>
                        <div>
                            {Array.isArray(selected?.attributes) && selected.attributes.length > 0 ? (
                                <table className="w-full text-left border mt-2">
                                    <thead>
                                    <tr className="bg-gray-100">
                                        <th className="border p-2">Атрибут</th>
                                        <th className="border p-2">Значение</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {selected.attributes.map((attr) => (
                                        <tr key={`${attr.name}_${attr.value}`}>
                                            <td className="border p-2">{attr.name}</td>
                                            <td className="border p-2">{attr.value}</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            ) : (
                                <p className="text-gray-500 mt-2">Нет атрибутов</p>
                            )}
                        </div>

                        <h4 className="mt-4 font-semibold">Описание:</h4>
                        <textarea
                            className="border w-full p-2 h-32 resize-none overflow-auto"
                            value={selected?.description || ''}
                            maxLength={200}
                            onChange={e => handleDescriptionChange(e.target.value)}
                            readOnly={isAdmin}
                        />

                        <div className="mt-4 flex justify-end gap-2">
                            {!isAdmin &&  <button
                                onClick={handleSaveDescription}
                                className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700"
                            >
                                Сохранить
                            </button>}
                            <button
                                onClick={() => setSelected(null)}
                                className="text-gray-600 hover:underline"
                            >
                                Закрыть
                            </button>
                        </div>
                    </Dialog.Panel>
                </div>
            </Dialog>

            <Dialog open={sellDialogOpen} onClose={() => setSellDialogOpen(false)} className="relative z-50">
                <div className="fixed inset-0 bg-black/30" />
                <div className="fixed inset-0 flex items-center justify-center p-4">
                    <Dialog.Panel className="bg-white rounded-xl shadow p-6 w-full max-w-md">
                        <Dialog.Title className="text-xl font-bold mb-4">
                            {operationType === 'sale' ? 'Продажа:' : 'Списание:'} {partToSell?.name}
                        </Dialog.Title>

                        <div className="mb-2">Артикул: {partToSell?.part_number}</div>
                        <div className="mb-2">Доступно на складе: {partToSell?.quantity} шт.</div>
                        <div className="mb-4">Цена за единицу: {partToSell?.price} BYN</div>

                        <div className="mb-4">
                            <label className="block mb-2 font-medium">
                                {operationType === 'sale' ? 'Количество для продажи:' : 'Количество для списания:'}
                            </label>
                            <input
                                type="number"
                                min="1"
                                max={partToSell?.quantity || 1}
                                value={sellQuantity}
                                onChange={(e) => {
                                    const value = Math.max(
                                        1,
                                        Math.min(
                                            partToSell?.quantity || 1,
                                            parseInt(e.target.value) || 1
                                        )
                                    );
                                    setSellQuantity(value);
                                }}
                                className="border p-2 w-full rounded"
                            />
                        </div>

                        <div className="mt-6 font-bold">
                            Итого: {((partToSell?.price || 0) * sellQuantity).toFixed(2)} руб.
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setSellDialogOpen(false)}
                                className="px-4 py-2 border rounded hover:bg-gray-50"
                            >
                                Отмена
                            </button>
                            <button
                                onClick={() => partToSell && handleTransaction(partToSell.part_id, sellQuantity,partToSell.supplier)}
                                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                                disabled={!partToSell?.quantity}
                            >
                                {operationType === 'sale' ? 'Подтвердить продажу' : 'Подтвердить списание'}
                            </button>
                        </div>
                    </Dialog.Panel>
                </div>
            </Dialog>

        </div>
    )
}
