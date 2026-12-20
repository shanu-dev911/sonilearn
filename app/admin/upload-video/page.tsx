"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase-client";
import { onAuthStateChanged } from "firebase/auth";
import {
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    query,
    orderBy,
    serverTimestamp,
} from "firebase/firestore";
import {
    ArrowLeft,
    Upload,
    Trash2,
    Sparkles,
    Layers,
    ExternalLink,
    ShieldAlert,
    FileText
} from "lucide-react";

import {
    ALL_VIDEO_EXAMS,
    extractYoutubeId,
    getSubjectsForVideoExam,
} from "@/lib/video-utils";

// ⚠️ ADMIN SECURITY: Sirf authorized admin emails hi video upload/delete kar sakte hain
const ADMIN_EMAILS = [
    "supportsonilearn@gmail.com",
    "shanusharma@gmail.com",
    "admin@sonilearn.in",
];

export default function AdminUploadVideoPage() {
    const router = useRouter();

    // Auth & Admin check
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [checkingAuth, setCheckingAuth] = useState(true);

    // Form States
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState(""); // 📝 Kuch likhne ke liye detailed notes/description
    const [exam, setExam] = useState("SSC GD");
    const [subject, setSubject] = useState("Maths");
    const [faculty, setFaculty] = useState("");
    const [duration, setDuration] = useState("45 Mins");
    const [youtubeInput, setYoutubeInput] = useState("");
    const [isLatest, setIsLatest] = useState(false);

    // Status & List States
    const [uploading, setUploading] = useState(false);
    const [videosList, setVideosList] = useState<any[]>([]);
    const [loadingList, setLoadingList] = useState(true);

    // Exam change hone par subject auto-adjust
    const handleExamChange = (newExam: string) => {
        setExam(newExam);
        const subjects = getSubjectsForVideoExam(newExam);
        if (subjects.length > 0) {
            setSubject(subjects[0]);
        }
    };

    // Auth Listener
    useEffect(() => {
        const unsub = onAuthStateChanged(auth, (user) => {
            if (!user) {
                router.push("/login");
                return;
            }

            const email = (user.email || "").toLowerCase().trim();
            const allowed = ADMIN_EMAILS.map((e) => e.toLowerCase().trim()).includes(email);

            setCurrentUser(user);
            setIsAdmin(allowed);
            setCheckingAuth(false);

            if (allowed) {
                fetchVideos();
            } else {
                setLoadingList(false);
            }
        });

        return () => unsub();
    }, [router]);

    // Firestore se uploaded videos lana
    const fetchVideos = async () => {
        try {
            setLoadingList(true);
            const q = query(collection(db, "videos"), orderBy("createdAt", "desc"));
            const snap = await getDocs(q);
            const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            setVideosList(list);
        } catch (err) {
            console.error("Fetch error:", err);
        } finally {
            setLoadingList(false);
        }
    };

    // Video Submit / Upload Handler
    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!title.trim() || !youtubeInput.trim() || !faculty.trim()) {
            alert("Kripya Class Title, Teacher ka naam aur YouTube URL teeno bharein.");
            return;
        }

        const videoId = extractYoutubeId(youtubeInput);
        if (!videoId) {
            alert("Kripya valid YouTube Link ya 11-character Video ID enter karein.");
            return;
        }

        try {
            setUploading(true);

            await addDoc(collection(db, "videos"), {
                title: title.trim(),
                description: description.trim(), // 📝 Notes/Description save ho raha hai
                exam: exam,
                subject: subject,
                faculty: faculty.trim(),
                duration: duration.trim(),
                youtubeId: videoId,
                isLatest: isLatest,
                createdAt: serverTimestamp(),
            });

            alert("Video lecture aur Notes safaltapoorvak live portal par publish ho gaye! 🎉");

            // Reset form
            setTitle("");
            setDescription("");
            setYoutubeInput("");
            setFaculty("");
            setIsLatest(false);

            fetchVideos();
        } catch (err: any) {
            console.error("Upload error:", err);
            alert(err.message || "Video publish karne me error aayi.");
        } finally {
            setUploading(false);
        }
    };

    // Video Delete Handler
    const handleDelete = async (id: string, vidTitle: string) => {
        if (!confirm(`Kya aap "${vidTitle}" ko delete karna chahte hain?`)) return;

        try {
            await deleteDoc(doc(db, "videos", id));
            setVideosList((prev) => prev.filter((v) => v.id !== id));
            alert("Video delete ho gaya.");
        } catch (err) {
            console.error("Delete error:", err);
            alert("Delete karne me error aayi.");
        }
    };

    if (checkingAuth) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!isAdmin) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white border border-rose-200 rounded-3xl p-8 text-center shadow-sm">
                    <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <ShieldAlert size={28} />
                    </div>
                    <h1 className="text-xl font-black text-slate-900">Access Denied</h1>
                    <p className="text-xs text-slate-500 mt-2">
                        Yeh page sirf authorized SoniLearn admin account ke liye hai.
                    </p>
                    <button
                        onClick={() => router.push("/")}
                        className="mt-6 w-full bg-slate-900 text-white py-3 rounded-xl font-bold text-xs"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 pb-24 font-sans">

            {/* Top Navbar */}
            <div className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 py-3.5 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.push("/")}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <div>
                        <h1 className="text-base font-black text-slate-900">Admin Video Studio 🎬</h1>
                        <p className="text-[11px] text-slate-500 font-medium">Upload & Manage Coaching Classes with Notes</p>
                    </div>
                </div>

                <button
                    onClick={() => router.push("/videos")}
                    className="text-xs font-bold text-blue-600 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-xl hover:bg-blue-100 flex items-center gap-1.5 transition-all"
                >
                    <span>Live Portal</span>
                    <ExternalLink size={13} />
                </button>
            </div>

            <div className="max-w-3xl mx-auto px-4 pt-6 space-y-8">

                {/* 1. UPLOAD FORM */}
                <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-sm">
                    <div className="flex items-center gap-2 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                            <Upload size={18} />
                        </div>
                        <h2 className="text-lg font-black text-slate-900">
                            Upload New Video Lecture & Notes
                        </h2>
                    </div>
                    <p className="text-xs text-slate-500 mb-6 font-medium">
                        YouTube link aur class ke important notes/details yahan likhein.
                    </p>

                    <form onSubmit={handleUpload} className="space-y-4">

                        {/* Title */}
                        <div>
                            <label className="text-xs font-bold text-slate-700 block mb-1.5">
                                Class Title *
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Percentage Shortcuts & Tricky PYQs (Class 01)"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
                            />
                        </div>

                        {/* 📝 Class Description & Notes (Bada Text Box Likhne Ke Liye) */}
                        <div>
                            <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                                <FileText size={14} className="text-indigo-600" />
                                Class Notes & Important Summary (Kuch bhi likhne ke liye)
                            </label>
                            <textarea
                                rows={4}
                                placeholder="Yahan class ke baare me likhein: Jaise topic overview, important formulas, shortcut tricks, homework sawal ya PDF notes ka link..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs font-medium text-slate-800 outline-none focus:border-blue-500 leading-relaxed resize-y"
                            />
                        </div>

                        {/* Exam & Subject */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                                    Target Exam *
                                </label>
                                <select
                                    value={exam}
                                    onChange={(e) => handleExamChange(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-blue-500"
                                >
                                    {ALL_VIDEO_EXAMS.map((examName) => (
                                        <option key={examName} value={examName}>
                                            {examName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                                    Subject *
                                </label>
                                <select
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-blue-500"
                                >
                                    {getSubjectsForVideoExam(exam).map((sub) => (
                                        <option key={sub} value={sub}>
                                            {sub}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Faculty & Duration */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                                    Teacher / Coaching Name *
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Sharma Sir (Apex Coaching)"
                                    value={faculty}
                                    onChange={(e) => setFaculty(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                                    Duration
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. 45 Mins"
                                    value={duration}
                                    onChange={(e) => setDuration(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {/* YouTube Link / ID */}
                        <div>
                            <label className="text-xs font-bold text-slate-700 block mb-1.5">
                                YouTube URL ya Video ID *
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ ya direct ID"
                                value={youtubeInput}
                                onChange={(e) => setYoutubeInput(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
                            />
                        </div>

                        {/* Hero Highlight Checkbox */}
                        <div className="flex items-center gap-2 pt-2">
                            <input
                                type="checkbox"
                                id="isLatestCheckbox"
                                checked={isLatest}
                                onChange={(e) => setIsLatest(e.target.checked)}
                                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                            />
                            <label htmlFor="isLatestCheckbox" className="text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer">
                                <Sparkles size={14} className="text-amber-500" />
                                Highlight this class in Top Hero Banner
                            </label>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={uploading}
                            className={`w-full py-4 rounded-2xl font-black text-white text-xs uppercase tracking-wider transition-all shadow-md mt-4 ${uploading ? "bg-slate-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20 active:scale-98"
                                }`}
                        >
                            {uploading ? "Publishing Class..." : "🚀 Publish Class & Notes to Live Portal"}
                        </button>
                    </form>
                </div>

                {/* 2. UPLOADED VIDEOS LIST */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                        <h3 className="text-xs font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                            <Layers size={14} /> Uploaded Lectures ({videosList.length})
                        </h3>
                    </div>

                    {loadingList ? (
                        <div className="text-center py-8 text-xs font-bold text-slate-400">
                            Loading lectures...
                        </div>
                    ) : videosList.length === 0 ? (
                        <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 text-slate-400 text-xs font-semibold">
                            Abhi koi video upload nahi hui hai. Upar diye gaye form se pehla lecture upload karein.
                        </div>
                    ) : (
                        videosList.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                            >
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <span className="text-[10px] font-black text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md uppercase">
                                            {item.exam}
                                        </span>
                                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md">
                                            {item.subject}
                                        </span>
                                        {item.isLatest && (
                                            <span className="text-[9px] font-black text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded uppercase">
                                                Hero Featured
                                            </span>
                                        )}
                                    </div>

                                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                        {item.title}
                                    </h4>

                                    {/* Agar description likha hai toh preview dikhega */}
                                    {item.description && (
                                        <p className="text-[11px] text-slate-600 line-clamp-1 mt-1 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                                            📝 {item.description}
                                        </p>
                                    )}

                                    <p className="text-[11px] text-slate-400 font-medium mt-1">
                                        {item.faculty} • {item.duration} • ID: {item.youtubeId}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                                    <button
                                        onClick={() => handleDelete(item.id, item.title)}
                                        className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-100 transition-colors"
                                        title="Delete Video"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

            </div>
        </div>
    );
}