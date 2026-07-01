'use client';
import { useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import styles from './styles.module.css';
import axios from "axios";

interface Product {
    typeExists: boolean;
    [key: string]: string | number | boolean;
}

interface AddedPartInfo {
    name: string;
    part_number: string;
    part_type: string;
    quantity: number;
    supplier_name: string;
    added: boolean;
    errorMessage: string;
}

function UploadResult({ data, onClose }: { data: AddedPartInfo[], onClose: () => void }) {
    return (
        <div className="border p-4 rounded shadow-md mt-6">
            <h2 className="text-lg font-bold mb-2">Добавленные запчасти</h2>
            <div className={styles.tableContainer}>
                <table className={styles.dataTable}>
                    <thead>
                    <tr className="bg-gray-100">
                        <th className={styles.dataTableHeader}>Наименование товара</th>
                        <th className={styles.dataTableHeader}>Артикул</th>
                        <th className={styles.dataTableHeader}>Тип товара</th>
                        <th className={styles.dataTableHeader}>Количество</th>
                        <th className={styles.dataTableHeader}>Поставщик</th>
                        <th className={styles.dataTableHeader}>Добавлено</th>
                        <th className={styles.dataTableHeader}>Ошибки</th>
                    </tr>
                    </thead>
                    <tbody>
                    {data.map((part, idx) => (
                        <tr key={idx} className={styles.dataTableCell} style={{ color: part.added ? 'black' : 'red' }}>
                            <td className={styles.dataTableCell}>{part.name}</td>
                            <td className={styles.dataTableCell}>{part.part_number}</td>
                            <td className={styles.dataTableCell}>{part.part_type}</td>
                            <td className={styles.dataTableCell}>{part.quantity}</td>
                            <td className={styles.dataTableCell}>{part.supplier_name}</td>
                            <td className={styles.dataTableCell}>{part.added ? 'Да' : 'Нет'}</td>
                            <td className={styles.dataTableCell}>{part.errorMessage}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
            <button
                onClick={onClose}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 mt-2 ml-1 mr-1"
            >
                OK
            </button>
        </div>
    );
}


export default function ImportPage() {
    const [fileName, setFileName] = useState('');
    const [products, setProducts] = useState<Product[]>([]);
    const [addedParts, setAddedParts] = useState<AddedPartInfo[] | null>(null);
    const [supplier, setSupplier] = useState('');
    const [loading, setLoading] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [enableFileField, setEnableFileField] = useState(true);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [fileError, setFileError] = useState<string | null>(null);

    const validateFile = (file: File): (string | null) => {
        if (!file.name.endsWith('.xlsx')) {
            return 'Файл должен быть в формате .xlsx';
        }
        if (file.size > 5 * 1024 * 1024) {
            return 'Файл слишком большой (макс. 5 МБ)';
        }
        return null;
    };

    const handleCheckFile = async () => {
        if (!selectedFile) return;
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', selectedFile);

            const res = await axiosInstance.post('/parts/import/preview', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            setProducts(res.data.products);
            setSupplier(res.data.supplier);
            setShowConfirm(true);
            setEnableFileField(false);
        } catch (e) {
            if (axios.isAxiosError(e)) {
                const serverMessage = e.response?.data?.message;
                if (Array.isArray(serverMessage)) {
                    alert('Ошибка при чтении файла: ' + serverMessage.join(', '));
                } else if (typeof serverMessage === 'string') {
                    alert('Ошибка при чтении файла: ' + serverMessage);
                } else {
                    alert('Ошибка при чтении файла: Неизвестная ошибка');
                }
            } else {
                alert('Ошибка при чтении файла: ' + (e as Error).message);
            }

        } finally {
            setLoading(false);
        }
    };

    const handleConfirmImport = async (mode: 'onlyExisting' | 'createNewTypes') => {
        const userRole = localStorage.getItem('userRole');
        const isAdmin = userRole === 'admin';
        const adminPassword = mode === 'createNewTypes' && !isAdmin
            ? prompt('Введите пароль администратора')
            : undefined;

        try {
            const res = await axiosInstance.post('/parts', {
                products,
                supplier,
                mode,
                adminPassword,
            });
            setAddedParts(res.data);
            setProducts([]);
            setShowConfirm(false);
        } catch (e: any) {
            if (e.response) {
                const status = e.response.status;
                const message = e.response.data?.message || 'Неизвестная ошибка';

                if (status === 403) {
                    alert('Неверный пароль администратора, пожалуйста попробуйте снова.');
                } else {
                    alert(`Ошибка при импорте: ${message}`);
                }
            } else {
                alert('Произошла непредвиденная ошибка');
            }
        }
    };


    return (
        <div className={`m-2 ${styles.importContainer}`}>
            <h2 className={"mt-2 mb-2"}>Добавление автозапчастей</h2>
            <div className={`flex flex-row ${styles.inputSection}`}>
                <div style={{ width: '30rem' }}>
                    <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                            e.preventDefault();
                            const file = e.dataTransfer.files[0];
                            if (file) {
                                setSelectedFile(file);
                                setFileError(validateFile(file));
                            }
                        }}
                        className="border border-dashed border-gray-400 rounded px-4 py-8 text-center text-gray-600 bg-white hover:bg-gray-100 transition-colors cursor-pointer"
                        onClick={() => document.getElementById('fileInput')?.click()}
                    >
                        {selectedFile ? (
                            <p className="text-black font-medium">{selectedFile.name}</p>
                        ) : (
                            <p>Перетащите файл сюда или нажмите для выбора</p>
                        )}
                        <input
                            type="file"
                            accept=".xlsx"
                            id="fileInput"
                            hidden
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    setSelectedFile(file);
                                    setFileError(validateFile(file));
                                }
                            }}
                        />
                    </div>
                    <div className="text-red-600 text-sm mt-1 h-5">
                        {fileError || '\u00A0'}
                    </div>
                </div>

                <button
                    onClick={handleCheckFile}
                    disabled={loading || !!fileError || !selectedFile}
                    className={`px-4 py-2 rounded mb-6 mr-2 ml-2 h-11 text-white ${
                        loading || !!fileError || !selectedFile
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                >
                    {loading ? 'Загрузка...' : 'Проверить файл'}
                </button>
            </div>

            {showConfirm && (
                <div className={styles.previewSection}>
                    <h3 className={"mt-2 mb-2"}>Поставщик: {supplier}</h3>
                    <div className={styles.tableContainer}>
                        <table className={styles.dataTable}>
                            <thead>
                            <tr>
                                {Object.keys(products[0] || {}).map((key) => key !== 'typeExists' &&
                                    <th key={key} className={styles.dataTableHeader}>{key}</th>
                                )}
                            </tr>
                            </thead>
                            <tbody>
                            {products.map((prod, idx) => (
                                <tr key={idx} className={!prod.typeExists ? styles.invalidTypeRow : ''}>
                                    {Object.entries(prod).map(([key, val]) => (
                                        key !== 'typeExists' && <td key={key} className={styles.dataTableCell}>{val as string | number}</td>
                                    ))}
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>

                    {products.some(p=>p.typeExists === true) && (
                        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 mt-2 ml-1 mr-1"
                                onClick={() => handleConfirmImport('onlyExisting')}>Добавить без создания новых типов
                        </button>
                    )}
                    {products.some(p => p.typeExists === false) && (
                        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 mt-2 ml-1 mr-2" onClick={() => handleConfirmImport('createNewTypes')}>
                            Добавить с созданием новых типов
                        </button>
                    )}
                    <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 mr-2" onClick={() => { setShowConfirm(false); }}>Отмена</button>
                </div>
            )}
            {addedParts && (
                <UploadResult data={addedParts} onClose={() => setAddedParts(null)} />
            )}
        </div>
    );
}