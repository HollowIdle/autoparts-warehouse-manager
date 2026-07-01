import { useEffect, useRef, useState } from 'react'
import axiosInstance from "../utils/axiosInstance";

export default function SupplierSelector({ value, onChange }: {
    value: string,
    onChange: (value: string) => void
}) {
    const [options, setOptions] = useState<string[]>([])
    const [input, setInput] = useState(value || '')
    const [showDropdown, setShowDropdown] = useState(false)
    const wrapperRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        setInput(value || '')
    }, [value])

    useEffect(() => {
        axiosInstance.get('/suppliers').then(res => {
            setOptions(res.data.map((s: any) => s.company_name))
        })
    }, [])

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setShowDropdown(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const filtered = options.filter(o => o.toLowerCase().includes(input.toLowerCase()))

    return (
        <div className="relative w-55" ref={wrapperRef}>
            <input
                className="border p-2 w-full min-w-55"
                placeholder="Поставщик"
                value={input}
                onFocus={() => setShowDropdown(true)}
                onChange={e => {
                    const val = e.target.value
                    setInput(val)
                    onChange(val)
                    setShowDropdown(true)
                }}
            />
            {showDropdown && (
                <ul className="absolute bg-white border max-h-40 overflow-y-auto w-full z-10">
                    {filtered.map(option => (
                        <li
                            key={option}
                            className="px-2 py-1 hover:bg-gray-200 cursor-pointer"
                            onClick={() => {
                                setInput(option)
                                onChange(option)
                                setShowDropdown(false)
                            }}
                        >
                            {option}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
