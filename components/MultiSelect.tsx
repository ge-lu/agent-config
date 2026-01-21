import React, { useState, useRef, useEffect } from 'react';
import { Icons } from './Icons';

interface Option {
    label: string;
    value: string;
}

interface MultiSelectProps {
    options: Option[];
    value: string[];
    onChange: (value: string[]) => void;
    placeholder?: string;
    className?: string;
}

export const MultiSelect: React.FC<MultiSelectProps> = ({
    options,
    value = [],
    onChange,
    placeholder = '请选择...',
    className = ''
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const handleOptionClick = (optionValue: string) => {
        const isSelected = value.includes(optionValue);
        let newValue;
        if (isSelected) {
            newValue = value.filter(v => v !== optionValue);
        } else {
            newValue = [...value, optionValue];
        }
        onChange(newValue);
    };

    const displayText = value.length > 0
        ? options.filter(opt => value.includes(opt.value)).map(opt => opt.label).join(', ')
        : placeholder;

    return (
        <div className={`relative ${className}`} ref={containerRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full px-3 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-left flex justify-between items-center ${isOpen ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-gray-300'
                    }`}
            >
                <span className={`block truncate ${value.length ? 'text-gray-900' : 'text-gray-400'}`}>
                    {displayText}
                </span>
                <Icons.ChevronDown
                    size={16}
                    className={`text-gray-400 transition-transform duration-200 shrink-0 ml-2 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto py-1 animate-in fade-in zoom-in-95 duration-100">
                    {options.length > 0 ? (
                        options.map(opt => {
                            const isSelected = value.includes(opt.value);
                            return (
                                <div
                                    key={opt.value}
                                    onClick={() => handleOptionClick(opt.value)}
                                    className={`px-3 py-2 cursor-pointer flex items-center gap-2 hover:bg-gray-50 transition-colors ${isSelected ? 'bg-blue-50/50' : ''
                                        }`}
                                >
                                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${isSelected
                                        ? 'bg-blue-600 border-blue-600'
                                        : 'border-gray-300 bg-white'
                                        }`}>
                                        {isSelected && <Icons.Check size={10} className="text-white" />}
                                    </div>
                                    <span className={`text-sm ${isSelected ? 'text-gray-900 font-medium' : 'text-gray-700'}`}>
                                        {opt.label}
                                    </span>
                                </div>
                            );
                        })
                    ) : (
                        <div className="px-3 py-2 text-sm text-gray-400 text-center">
                            No options available
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
