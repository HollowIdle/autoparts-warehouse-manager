"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [user, setUser] = useState<{ name?: string; surname?: string } | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      } catch (e) {
        console.error("Error parsing user data", e);
      }
    }
  }, []);

  return (
      <div className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)]">
        <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
          {user ? (
              <>
                <h1 className="text-3xl font-bold">
                  Добро пожаловать, {user.name} {user.surname}!
                </h1>
                <p className="text-lg">
                  Рады видеть вас в нашем приложении.
                </p>
              </>
          ) : (
              <>
                <p className="text-lg">Пожалуйста, войдите в систему</p>
                <a
                    className="px-3 py-1 border rounded bg-blue-500 text-white hover:bg-blue-600"
                    href="/auth"
                >
                  Страница авторизации
                </a>
              </>
          )}

          {user &&
              <div className="flex gap-4 items-center flex-col sm:flex-row">
                <a
                    className="px-3 py-1 border rounded bg-blue-500 text-white hover:bg-blue-600"
                    href="/parts"
                >
                  Перейти к списку автозапчастей
                </a>
              </div>
          }

        </main>

      </div>
  );
}