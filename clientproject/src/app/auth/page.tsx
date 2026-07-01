'use client';

import { useState } from 'react';
import axiosInstance, {setAccessTokenCookie} from '../../utils/axiosInstance';
import { useRouter } from 'next/navigation';
import axios from "axios";

export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const router = useRouter();

    const handleLogin = async () => {
        try {
            const res = await axiosInstance.post('/auth/login', {
                username,
                password
            }, {
                withCredentials: true
            });

            const { accessToken, user } = res.data;

            if (accessToken) {
                localStorage.setItem('jwt', accessToken);
                localStorage.setItem('userRole', user.role);
                setAccessTokenCookie(accessToken);
                localStorage.setItem('user', JSON.stringify(user));
                router.push('/parts');
            } else {
                setError('Неверный ответ от сервера');
            }
        } catch (e) {
            if (axios.isAxiosError(e)) {
                const serverMessage = e.response?.data?.message;
                if (Array.isArray(serverMessage)) {
                    setError('Ошибка входа: ' + serverMessage.join(', '));
                } else if (typeof serverMessage === 'string') {
                    setError('Ошибка входа: ' + serverMessage);
                } else {
                    setError('Ошибка входа: Неизвестная ошибка');
                }
            } else {
                setError('Ошибка входа: ' + (e as Error).message);
            }
        }
    };

    return (
        <div className="max-w-md mx-auto mt-10 p-6 border rounded shadow">
            <h2 className="text-2xl mb-4 font-bold">Вход</h2>
            <input
                className="w-full mb-3 px-4 py-2 border rounded"
                type="text"
                id="username"
                placeholder="Логин"
                value={username}
                onChange={e => setUsername(e.target.value)}
            />
            <input
                className="w-full mb-3 px-4 py-2 border rounded"
                type="password"
                id="password"
                placeholder="Пароль"
                value={password}
                onChange={e => setPassword(e.target.value)}
            />
            {error && <div className="text-red-600 mb-3">{error}</div>}
            <button
                type="button"
                id="loginButton"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 w-full"
                onClick={handleLogin}
            >
                Войти
            </button>
        </div>
    );
}
