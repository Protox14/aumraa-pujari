import React, { useState, useEffect } from "react";
import axios from "axios";
import PageMeta from "../../components/common/PageMeta";
import { AngleLeftIcon, AngleRightIcon, CalenderIcon } from "../../icons";
import { Modal } from "../../components/ui/modal";
import { getToken, decodeJWT } from "../../config/webStorage";
import { toast } from "../../utils/toast";

interface Slot {
    start_time: string; // "9:00"
    end_time: string;   // "10:00"
    status: "AVAILABLE" | "BOOKED" | "UNAVAILABLE";
}

interface DailySlots {
    [date: string]: Slot[];
}

const BookingPage = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [weekDates, setWeekDates] = useState<Date[]>([]);
    const [slotsData, setSlotsData] = useState<DailySlots>({});
    const [loading, setLoading] = useState(false);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState<{
        date: Date;
        hour: number;
        currentStatus: string;
    } | null>(null);
    const [targetStatus, setTargetStatus] = useState<"AVAILABLE" | "UNAVAILABLE" | "BOOKED">("UNAVAILABLE");

    // Hours: 9 AM to 6 PM (Last slot starts at 17:00 => 5 PM - 6 PM)
    // User Requirement: "9:00 AM to 6:00 PM". Slots are usually hourly.
    // 9-10, 10-11, ... 17-18.
    const hours = Array.from({ length: 9 }, (_, i) => i + 9);

    // Derive Pujari ID from token
    const getPujariId = () => {
        const token = getToken("auth_token");
        if (!token) return null;
        const decoded: any = decodeJWT(token);
        // Adjust based on your actual token structure.
        return decoded?.id || decoded?.pujari_id || decoded?.user_id;
    };

    const pujariId = getPujariId();

    useEffect(() => {
        generateWeek(currentDate);
    }, [currentDate]);

    useEffect(() => {
        if (weekDates.length > 0 && pujariId) {
            fetchWeeklySlots();
        }
    }, [weekDates]);

    const generateWeek = (date: Date) => {
        const startOfWeek = getStartOfWeek(date);
        const dates = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(startOfWeek);
            d.setDate(startOfWeek.getDate() + i);
            dates.push(d);
        }
        setWeekDates(dates);
    };

    const getStartOfWeek = (date: Date) => {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is sunday (Monday start)
        return new Date(d.setDate(diff));
    };

    const formatDateKey = (date: Date) => {
        return date.toISOString().split("T")[0];
    };

    const fetchWeeklySlots = async () => {
        setLoading(true);
        const newSlotsData: DailySlots = {};

        try {
            // Fetch slots for each day in parallel
            await Promise.all(weekDates.map(async (date) => {
                const dateStr = formatDateKey(date);
                try {
                    const response = await axios.get(`https://devback.hulcontrolsweek.com/api/order/shopify/getDailySlots?pujari_id=${pujariId}&date=${dateStr}`);
                    if (response.data) {
                        // Assuming response.data is the array of slots directly, or nested? 
                        // User said: "response like [ ... ]". So likely directly or under data.
                        // Standard axios: response.data is the body.
                        // The user example shows raw JSON array.
                        newSlotsData[dateStr] = Array.isArray(response.data) ? response.data : (response.data.data || []);
                    }
                } catch (err) {
                    console.error(`Failed to fetch slots for ${dateStr}`, err);
                    newSlotsData[dateStr] = []; // Fallback empty
                }
            }));
            setSlotsData(newSlotsData);
        } catch (error) {
            console.error("Error/Global fetching slots", error);
            toast.error("Failed to load schedule.");
        } finally {
            setLoading(false);
        }
    };

    const getSlotStatus = (date: Date, hour: number) => {
        const dateStr = formatDateKey(date);
        const daySlots = slotsData[dateStr] || [];

        // API returns "9:00", "14:00". Match start_time.
        // Check "9:00" and "09:00" just in case.
        const slot = daySlots.find(s => {
            const startH = parseInt(s.start_time.split(':')[0]);
            return startH === hour;
        });

        return slot?.status || "AVAILABLE";
    };

    const handlePrevWeek = () => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() - 7);
        setCurrentDate(newDate);
    };

    const handleNextWeek = () => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() + 7);
        setCurrentDate(newDate);
    };

    const isToday = (date: Date) => {
        const today = new Date();
        return (
            date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear()
        );
    };

    // --- Interaction ---
    const handleSlotClick = (date: Date, hour: number) => {
        const status = getSlotStatus(date, hour);
        // If booked, maybe prevent editing? User constraints: "If BOOKED, no other booking allowed".
        // But maybe admin can override? Implicitly, blocking is allowed.
        // I'll allow opening modal to see details or change if needed.
        setSelectedSlot({ date, hour, currentStatus: status });
        // Default target status logic
        if (status === "AVAILABLE") setTargetStatus("UNAVAILABLE");
        else if (status === "UNAVAILABLE") setTargetStatus("AVAILABLE");
        else setTargetStatus("AVAILABLE"); // If booked, maybe release?

        setIsModalOpen(true);
    };

    const handleSaveSlot = async () => {
        if (!selectedSlot || !pujariId) return;

        const { date, hour } = selectedSlot;
        const dateStr = formatDateKey(date);
        const startTime = `${hour}:00`;
        const endTime = `${hour + 1}:00`;

        // Construct Payload
        const payload = {
            pujari_id: pujariId, // User provided 4 in example.
            date: dateStr,
            slots: [
                {
                    from: startTime,
                    to: endTime,
                    status: targetStatus
                }
            ]
        };

        try {
            // User didn't give distinct POST url. Assuming updateDailySlots based on getDailySlots pattern.
            // Or standard REST convention.
            // User said "get api url->...". I will try "updateDailySlots" or just "dailySlots" POST.
            // I will use "updateDailySlots" for now.
            const response = await axios.post(`https://devback.hulcontrolsweek.com/api/order/shopify/upsertSlots`, payload);

            // Optimistic update or Refetch
            // Refetching single day or whole week? Whole week is easier logic but heavier.
            // Let's manually update local state to avoid flicker/latency.
            setSlotsData(prev => {
                const daySlots = [...(prev[dateStr] || [])];
                const idx = daySlots.findIndex(s => parseInt(s.start_time.split(':')[0]) === hour);

                const newSlotItem = {
                    start_time: startTime,
                    end_time: endTime,
                    status: targetStatus
                };

                if (idx >= 0) {
                    daySlots[idx] = newSlotItem;
                } else {
                    daySlots.push(newSlotItem);
                }
                return {
                    ...prev,
                    [dateStr]: daySlots
                };
            });

            toast.success("Slot updated successfully!");
            setIsModalOpen(false);
        } catch (error) {
            console.error("Update failed", error);
            toast.error("Failed to update slot.");
        }
    };

    return (
        <>
            <PageMeta
                title="Booking Management | Pujari Dashboard"
                description="Manage your availability and bookings."
            />

            <div className="flex flex-col h-[calc(100vh-130px)] bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 gap-4">
                    <div className="flex items-center gap-2">
                        <h1 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                            <span className="p-2 bg-brand-50 dark:bg-brand-500/10 rounded-lg">
                                <CalenderIcon className="w-5 h-5 text-brand-500" />
                            </span>
                            Booking Schedule
                        </h1>
                    </div>

                    <div className="flex items-center gap-4 bg-gray-50 dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700">
                        <button
                            onClick={handlePrevWeek}
                            className="p-1.5 hover:bg-white dark:hover:bg-gray-700 rounded-md transition-colors text-gray-600 dark:text-gray-400"
                        >
                            <AngleLeftIcon className="w-5 h-5" />
                        </button>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 min-w-[140px] text-center select-none">
                            {weekDates.length > 0 &&
                                `${weekDates[0].toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${weekDates[6].toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
                        </span>
                        <button
                            onClick={handleNextWeek}
                            className="p-1.5 hover:bg-white dark:hover:bg-gray-700 rounded-md transition-colors text-gray-600 dark:text-gray-400"
                        >
                            <AngleRightIcon className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-medium">
                        <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-blue-100 border border-blue-300"></div>
                            <span className="text-gray-600 dark:text-gray-400">Booked</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-gray-100 border border-gray-300 pattern-diagonal-lines"></div>
                            <span className="text-gray-600 dark:text-gray-400">UNAVAILABLE</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-white border border-gray-200"></div>
                            <span className="text-gray-600 dark:text-gray-400">Available</span>
                        </div>
                    </div>
                </div>

                {/* Calendar Grid */}
                <div className="flex-1 overflow-auto flex flex-col relative">
                    {loading && (
                        <div className="absolute inset-0 bg-white/50 dark:bg-gray-900/50 z-20 flex items-center justify-center backdrop-blur-sm">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
                        </div>
                    )}

                    {/* Days Header */}
                    <div className="grid grid-cols-8 border-b border-gray-200 dark:border-gray-700 min-w-[800px]">
                        <div className="p-4 border-r border-gray-100 dark:border-gray-800/50 w-20 bg-gray-50/50 dark:bg-gray-800/50 sticky left-0 z-10">
                            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Time</span>
                        </div>
                        {weekDates.map((date) => (
                            <div
                                key={date.toString()}
                                className={`p-3 text-center border-r border-gray-100 dark:border-gray-800/50 min-w-[100px] flex flex-col items-center justify-center gap-1 ${isToday(date) ? "bg-blue-50/30 dark:bg-blue-900/10" : "bg-white dark:bg-gray-900"
                                    }`}
                            >
                                <span className={`text-xs font-semibold uppercase tracking-wider ${isToday(date) ? "text-brand-600 dark:text-brand-400" : "text-gray-500 dark:text-gray-400"}`}>
                                    {date.toLocaleDateString("en-US", { weekday: "short" })}
                                </span>
                                <div className={`w-8 h-8 flex items-center justify-center rounded-full text-lg ${isToday(date)
                                    ? "bg-brand-500 text-white font-bold shadow-md shadow-brand-500/20"
                                    : "text-gray-800 dark:text-gray-200 font-medium"
                                    }`}>
                                    {date.getDate()}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Time Slots */}
                    <div className="flex-1 overflow-y-auto min-w-[800px]">
                        {hours.map((hour) => (
                            <div key={hour} className="grid grid-cols-8 group">
                                {/* Time Column */}
                                <div className="p-3 border-r border-b border-gray-100 dark:border-gray-800/50 flex items-start justify-center text-xs font-medium text-gray-400 w-20 sticky left-0 bg-white dark:bg-gray-900 z-10 group-hover:bg-gray-50 dark:group-hover:bg-gray-800/50 transition-colors">
                                    <div className="-mt-2.5 bg-white dark:bg-gray-900 px-1">
                                        {hour === 12 ? "12 PM" : hour > 12 ? `${hour - 12} PM` : `${hour} AM`}
                                    </div>
                                </div>

                                {/* Day Columns */}
                                {weekDates.map((date) => {
                                    const key = `${formatDateKey(date)}-${hour}`;
                                    const status = getSlotStatus(date, hour);
                                    const isDayToday = isToday(date);

                                    return (
                                        <div
                                            key={key}
                                            onClick={() => handleSlotClick(date, hour)}
                                            className={`relative border-r border-b border-gray-100 dark:border-gray-800/50 h-20 transition-all duration-200 
                        ${isDayToday ? "bg-blue-50/10" : ""}
                        ${status === "BOOKED"
                                                    ? "bg-blue-50 dark:bg-blue-900/20 cursor-pointer hover:opacity-80"
                                                    : status === "UNAVAILABLE"
                                                        ? "bg-gray-100 dark:bg-gray-800 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700"
                                                        : "bg-transparent cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5"
                                                }
                      `}
                                        >
                                            {status === "BOOKED" && (
                                                <div className="absolute inset-1 bg-blue-100 dark:bg-blue-900/40 border-l-4 border-blue-500 rounded-r-md p-2 flex flex-col justify-center">
                                                    <span className="text-xs font-bold text-blue-700 dark:text-blue-300">BOOKED</span>
                                                </div>
                                            )}

                                            {status === "UNAVAILABLE" && (
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <div className="w-full h-full opacity-20 bg-[linear-gradient(45deg,#000_25%,transparent_25%,transparent_50%,#000_50%,#000_75%,transparent_75%,transparent)] bg-[length:10px_10px]" />
                                                    <span className="absolute text-xs font-medium text-gray-500 bg-white/90 dark:bg-gray-800/90 px-2 py-0.5 rounded shadow-sm backdrop-blur-sm border border-gray-200 dark:border-gray-700">UNAVAILABLE</span>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} className="max-w-[500px] p-6">
                <div className="flex flex-col">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-1">
                        {selectedSlot ? `Update Slot` : 'Slot Details'}
                    </h3>
                    <p className="text-sm text-gray-500 mb-6">
                        {selectedSlot && `${selectedSlot.date.toDateString()} • ${selectedSlot.hour}:00 - ${selectedSlot.hour + 1}:00`}
                    </p>

                    <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Set Status</label>
                        <div className="grid grid-cols-3 gap-3">
                            {/* <button
                                onClick={() => setTargetStatus("AVAILABLE")}
                                className={`p-3 rounded-lg border text-sm font-medium transition-all ${targetStatus === "AVAILABLE"
                                    ? "bg-green-50 border-green-500 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                                    : "border-gray-200 hover:border-green-300 dark:border-gray-700"
                                    }`}
                            >
                                Available
                            </button> */}
                            <button
                                onClick={() => setTargetStatus("UNAVAILABLE")}
                                className={`p-3 rounded-lg border text-sm font-medium transition-all ${targetStatus === "UNAVAILABLE"
                                    ? "bg-gray-100 border-gray-500 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                                    : "border-gray-200 hover:border-gray-400 dark:border-gray-700"
                                    }`}
                            >
                                UnAvailable
                            </button>
                            {/* <button
                                onClick={() => setTargetStatus("BOOKED")}
                                className={`p-3 rounded-lg border text-sm font-medium transition-all ${targetStatus === "BOOKED"
                                    ? "bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                                    : "border-gray-200 hover:border-blue-300 dark:border-gray-700"
                                    }`}
                            >
                                Booked
                            </button> */}
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 mt-8">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg dark:text-gray-400 dark:hover:bg-gray-800"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSaveSlot}
                            className="px-4 py-2 text-sm font-medium text-white bg-brand-500 hover:bg-brand-600 rounded-lg shadow-sm"
                        >
                            Save Changes
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default BookingPage;
