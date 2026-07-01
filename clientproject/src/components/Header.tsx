'use client';

import Link from 'next/link';
import {useEffect, useState} from "react";

export default function Header() {
    const [role, setRole] = useState<string | null>(null);
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        setHydrated(true);
        const userRole = localStorage.getItem('userRole');
        setRole(userRole);
    }, []);

    return (
        <header className="bg-blue-600 text-white p-4 flex justify-between items-center">
            <h1 className="text-xl font-bold">
                <Link href="/">Parts Warehouse</Link>
            </h1>
            {hydrated && (
                <nav className="space-x-4">
                    <Link href="/upload">Добавить автозапчасти</Link>
                    {role === 'admin' && <Link href="/part-types">Типы автозапчастей</Link>}
                    {role === 'admin' && <Link href="/users">Пользователи</Link>}
                    {role === 'admin' && <Link href="/suppliers">Поставщики</Link>}
                    <Link href="/parts">Список автозапчастей</Link>
                    <Link href="/auth">Выход</Link>
                </nav>
            )}
        </header>
    );
}
