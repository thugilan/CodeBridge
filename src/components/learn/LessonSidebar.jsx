import { useSessionStore } from '../../store/sessionStore';

export const LESSON_CATEGORIES = [
    {
        category: 'Variables',
        lessons: ['Declaring Variables', 'Data Types', 'Type Conversion']
    },
    {
        category: 'Control Flow',
        lessons: ['If / Else', 'For Loops', 'While Loops', 'Switch / Match']
    },
    {
        category: 'Functions',
        lessons: ['Defining Functions', 'Return Values', 'Default Arguments']
    },
    {
        category: 'OOP',
        lessons: ['Classes', 'Inheritance', 'Interfaces / Abstract Classes']
    },
    {
        category: 'Collections',
        lessons: ['Arrays / Lists', 'Maps / Dictionaries', 'Sets']
    },
    {
        category: 'Error Handling',
        lessons: ['Try / Catch', 'Custom Exceptions']
    }
];

export const FLAT_LESSONS = LESSON_CATEGORIES.flatMap(c =>
    c.lessons.map(title => ({ category: c.category, title }))
);

export default function LessonSidebar() {
    const { currentLesson, setCurrentLesson, completedLessons } = useSessionStore();

    const handleLessonClick = (lessonTitle) => {
        setCurrentLesson(lessonTitle);
    };

    return (
        <div className="w-[260px] h-full fixed left-0 top-[140px] overflow-y-auto scrollbar-hide border-r border-[#222222] bg-black pl-6 py-8 pr-4">
            <div className="flex flex-col gap-8 relative">
                <div className="absolute left-[3px] top-2 bottom-2 w-[1px] bg-[#222222] z-0" />

                {LESSON_CATEGORIES.map((section, catIdx) => (
                    <div key={catIdx} className="flex flex-col z-10">
                        <h4 className="text-[10px] text-[#555] uppercase tracking-[0.1em] mb-[12px] pl-4">
                            {section.category}
                        </h4>

                        <div className="flex flex-col gap-3">
                            {section.lessons.map((lesson, lessIdx) => {
                                const isCompleted = completedLessons.includes(lesson);
                                const isCurrent = currentLesson === lesson;
                                const isUpcoming = !isCompleted && !isCurrent;

                                return (
                                    <button
                                        key={lessIdx}
                                        onClick={() => handleLessonClick(lesson)}
                                        className="flex items-center gap-4 group text-left"
                                    >
                                        {/* Dot Indicator */}
                                        <div className="relative flex items-center justify-center w-[7px] h-[7px]">
                                            {isCompleted && (
                                                <div className="w-[7px] h-[7px] rounded-full bg-[#555]" />
                                            )}
                                            {isCurrent && (
                                                <div className="w-[7px] h-[7px] rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.35)]" />
                                            )}
                                            {isUpcoming && (
                                                <div className="w-[7px] h-[7px] rounded-full border border-[#333] bg-black transition-colors group-hover:bg-[#222]" />
                                            )}
                                        </div>

                                        {/* Label */}
                                        <span className={`transition-colors duration-200 ${isCompleted ? 'text-[13px] text-[#444]' :
                                            isCurrent ? 'text-[13px] text-white font-medium' :
                                                'text-[13px] text-[#444] group-hover:text-[#666]'
                                            }`}>
                                            {lesson}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
