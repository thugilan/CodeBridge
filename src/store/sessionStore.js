import { create } from "zustand";

export const useSessionStore = create((set) => ({
    sourceLang: null,
    targetLang: null,
    activeTab: "learn",
    completedLessons: [],
    currentLesson: null,
    recentConcepts: [],
    solvedProblems: [],
    lessonCache: {}, // { "Python-Java-Variables": { data } }

    setLanguages: (source, target) => set({ sourceLang: source, targetLang: target }),
    setActiveTab: (tab) => set({ activeTab: tab }),
    completeLesson: (lessonId, concept) => set((state) => ({
        completedLessons: [...state.completedLessons, lessonId],
        recentConcepts: [...state.recentConcepts, concept].slice(-10)
    })),
    setCurrentLesson: (lesson) => set({ currentLesson: lesson }),
    setCachedLesson: (key, data) => set((state) => ({
        lessonCache: { ...state.lessonCache, [key]: data }
    })),
    markSolved: (slug) => set((state) => ({
        solvedProblems: [...state.solvedProblems, slug]
    })),
}));
