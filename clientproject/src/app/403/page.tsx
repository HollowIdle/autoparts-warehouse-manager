'use client';

import { useRouter } from 'next/navigation';

export default function ForbiddenPage() {
    const router = useRouter();

    return (
        <div className="min-h-screen flex flex-col items-center justify-center text-center p-4">
            <h1 className="text-4xl font-bold text-red-600 mb-4">403 - Доступ запрещён</h1>
            <p className="text-lg text-gray-700 mb-6">
                У вас нет прав для просмотра данной страницы.
            </p>
            <button
                onClick={() => router.push('/')}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
                На главную
            </button>
        </div>
    );
}