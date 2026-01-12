import React, { useState, useRef, useEffect, useCallback, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, X, Plus } from 'lucide-react';

export default function CustomSelect({
    options: initialOptions = [],
    value,
    onChange,
    placeholder = "Select items...",
    className = "",
    isMultiSelect = true,
    onAddNewOption = null,
    addButtonLoading = false,
}) {

    const [options, setOptions] = useState(initialOptions.length > 0 ? initialOptions : []);
    const [selected, setSelected] = useState(value || []);
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [newOptionInput, setNewOptionInput] = useState("");
    const [isAdding, setIsAdding] = useState(false);

    const wrapperRef = useRef(null);
    const searchInputRef = useRef(null);
    const triggerRef = useRef(null);
    const dropdownContentRef = useRef(null);
    const [dropdownStyles, setDropdownStyles] = useState({
        top: 0,
        left: 0,
        width: 0,
    });

    useEffect(() => {
        if (value !== undefined) {
            setSelected(Array.isArray(value) ? value : value ? [value] : []);
        }
    }, [value]);

    useEffect(() => {
        if (initialOptions?.length > 0) {
            setOptions(initialOptions);
        }
    }, [initialOptions]);

    // Close outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            const clickedInsideWrapper = wrapperRef.current?.contains(e.target);
            const clickedInsideDropdown = dropdownContentRef.current?.contains(e.target);

            if (!clickedInsideWrapper && !clickedInsideDropdown) {
                setIsOpen(false);
                setSearchTerm("");
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const updateDropdownPosition = useCallback(() => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        setDropdownStyles({
            top: rect.bottom + 8,
            left: rect.left,
            width: rect.width,
        });
    }, []);

    useLayoutEffect(() => {
        if (!isOpen) return;
        updateDropdownPosition();
    }, [isOpen, updateDropdownPosition]);

    useEffect(() => {
        if (!isOpen) return;
        const handleReposition = () => updateDropdownPosition();
        window.addEventListener("resize", handleReposition);
        window.addEventListener("scroll", handleReposition, true);
        return () => {
            window.removeEventListener("resize", handleReposition);
            window.removeEventListener("scroll", handleReposition, true);
        };
    }, [isOpen, updateDropdownPosition]);

    useEffect(() => {
        if (isOpen && searchInputRef.current) searchInputRef.current.focus();
    }, [isOpen]);

    const filteredOptions = options.filter(option =>
        option?.label?.toLowerCase()?.includes(searchTerm?.toLowerCase())
    );

    const toggleOption = (val) => {
        let newSelected = [];

        if (isMultiSelect) {
            newSelected = selected.includes(val)
                ? selected.filter(v => v !== val)
                : [...selected, val];
        } else {
            newSelected = [val]; // only one
            setIsOpen(false); // close after single select
        }

        setSelected(newSelected);
        onChange?.(newSelected);
    };

    const removeTag = (value, e) => {
        e.stopPropagation();
        const newSelected = selected.filter(v => v !== value);
        setSelected(newSelected);
        onChange?.(newSelected);
    };

    const addNewOption = async () => {
        const trimmed = newOptionInput.trim();
        if (!trimmed) return;

        const newValue = trimmed.toLowerCase().replace(/\s+/g, "-");

        // Check if option already exists
        if (options.find(o => o.value === newValue)) {
            // If exists, just select it
            if (!selected.includes(newValue)) {
                const newSelected = [...selected, newValue];
                setSelected(newSelected);
                onChange?.(newSelected);
            }
            setNewOptionInput("");
            return;
        }

        // If onAddNewOption prop is provided, call the API
        if (onAddNewOption && typeof onAddNewOption === 'function') {
            setIsAdding(true);
            try {
                // Call the API function passed as prop
                const result = await onAddNewOption(trimmed);

                // If API returns success with new option data
                if (result && result.success) {
                    const newOption = {
                        value: result.value || newValue,
                        label: result.label || trimmed,
                        id: result.id // Include ID if returned from API
                    };

                    // Add to options list
                    setOptions(prev => [...prev, newOption]);

                    // Auto-select the new option
                    if (!selected.includes(newOption.value)) {
                        const newSelected = [...selected, newOption.value];
                        setSelected(newSelected);
                        onChange?.(newSelected);
                    }

                    setNewOptionInput("");
                } else {
                    // Handle API error if needed
                    console.error('Failed to add new option');
                }
            } catch (error) {
                console.error('Error adding new option:', error);
            } finally {
                setIsAdding(false);
            }
        } else {
            // Fallback: Add locally without API call (original behavior)
            const newOption = { value: newValue, label: trimmed };
            setOptions(prev => [...prev, newOption]);

            if (!selected.includes(newValue)) {
                const newSelected = [...selected, newValue];
                setSelected(newSelected);
                onChange?.(newSelected);
            }

            setNewOptionInput("");
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            addNewOption();
        }
    };

    const isButtonDisabled = !newOptionInput.trim() || isAdding || addButtonLoading;

    return (
        <div ref={wrapperRef} className={`relative ${className}`}>
            {/* Select Box */}
            <div
                ref={triggerRef}
                onClick={() => setIsOpen(!isOpen)}
                className="w-[90%] min-h-12 px-2 py-1 border border-gray-300 rounded-lg bg-white cursor-pointer hover:border-gray-400 transition-all flex items-center gap-2"
            >
                {/* Selected Tags */}
                <div className="flex flex-wrap gap-2 flex-1 max-h-7 overflow-y-auto scrollbar-thin scrollbar-track-gray-100 scrollbar-thumb-gray-300">
                    {selected.length === 0 && (
                        <span className="text-gray-500">{placeholder}</span>
                    )}

                    {isMultiSelect
                        ? selected.map((val) => {
                            const option = options.find(o => o.value === val);
                            return (
                                <span
                                    key={val}
                                    className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                                >
                                    {option?.label || val}
                                    {/* Cross for multi-select only */}
                                    <button
                                        onClick={(e) => removeTag(val, e)}
                                        className="hover:bg-blue-200 rounded-full p-0.5 transition-colors"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                </span>
                            );
                        })
                        : (() => {
                            const selectedVal = selected[0];
                            const option = options.find(o => o.value === selectedVal);

                            return selectedVal ? (
                                <span
                                    className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                                >
                                    {option?.label || selectedVal}
                                </span>
                            ) : (
                                <></>
                            )
                        })()
                    }

                </div>

                <ChevronDown
                    className={`w-5 h-5 text-gray-500 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
            </div>

            {/* Dropdown */}
            {isOpen && createPortal(
                <div
                    ref={dropdownContentRef}
                    style={{
                        position: "fixed",
                        top: dropdownStyles.top,
                        left: dropdownStyles.left,
                        width: dropdownStyles.width,
                    }}
                    className="mt-2 bg-white border border-gray-200 rounded-lg shadow-xl relative z-50 overflow-hidden"
                >

                    {/* Search */}
                    <div className="p-3 border-b bg-white">
                        <input
                            ref={searchInputRef}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500"
                            placeholder="Search..."
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>

                    {/* Options */}
                    <div className="max-h-64 overflow-y-auto bg-white">
                        {filteredOptions.length === 0 ? (
                            <div className="p-4 text-center text-gray-500 text-sm">No options found</div>
                        ) : (
                            filteredOptions.map(option => {
                                const isSelected = selected.includes(option.value);
                                return (
                                    <div
                                        key={option.value}
                                        onClick={() => toggleOption(option.value)}
                                        className="flex items-center gap-3 px-4 py-3 hover:bg-gray-100 cursor-pointer transition"
                                    >
                                        {isMultiSelect && (
                                            <div
                                                className={`w-5 h-5 rounded border flex items-center justify-center ${isSelected ? "bg-blue-600 border-blue-600" : "border-gray-300"
                                                    }`}
                                            >
                                                {isSelected && <Check className="w-4 h-4 text-white" />}
                                            </div>
                                        )}

                                        <span className={`text-sm ${isSelected ? "font-semibold" : ""}`}>
                                            {option.label}
                                        </span>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Add New Option */}
                    {
                        onAddNewOption !== null && (
                            <div className="w-full p-3 border-t bg-gray-50">
                                <div className="flex gap-2 w-full">
                                    <input
                                        value={newOptionInput}
                                        onChange={(e) => setNewOptionInput(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500"
                                        placeholder="Create new option..."
                                        onClick={(e) => e.stopPropagation()}
                                        disabled={isAdding || addButtonLoading}
                                    />
                                    <button
                                        onClick={addNewOption}
                                        disabled={isButtonDisabled}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-1 text-sm min-w-[44px] justify-center transition-colors"
                                    >
                                        {(isAdding || addButtonLoading) ? (
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <Plus className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        )
                    }


                </div>
                , document.body)}
        </div>
    );
}