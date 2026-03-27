export const stages = [
    {
        id: 1,
        title: "Tutorial Clouds",
        clueTitle: "Name",
        clueText: "Hello! My name is Nakuny. Welcome to my interactive SHMUP portfolio!",
        bgColor: "#5cacee",
        bossType: "UFO",
        waves: [
            { time: 1000, type: 'basic', count: 3 },
            { time: 4000, type: 'basic', count: 4 },
            { time: 8000, type: 'wave', count: 5 }
        ],
        bossTime: 14000
    },
    {
        id: 2,
        title: "Dusk Skies",
        clueTitle: "Nationality & Location",
        clueText: "I am from South Korea, currently based in Seoul.",
        bgColor: "#d2691e",
        bossType: "Dragon",
        waves: [
            { time: 1000, type: 'wave', count: 4 },
            { time: 4000, type: 'tank', count: 2 },
            { time: 7000, type: 'basic', count: 6 },
            { time: 11000, type: 'wave', count: 5 }
        ],
        bossTime: 17000
    },
    {
        id: 3,
        title: "Starry Night",
        clueTitle: "Skills",
        clueText: "I am fluent in Korean and English, and I also speak Spanish!",
        bgColor: "#191970",
        bossType: "Eyes",
        waves: [
            { time: 1000, type: 'tank', count: 3 },
            { time: 4000, type: 'fast', count: 5 },
            { time: 8000, type: 'wave', count: 6 },
            { time: 12000, type: 'basic', count: 8 }
        ],
        bossTime: 18000
    },
    {
        id: 4,
        title: "Cyber Void",
        clueTitle: "Experience",
        clueText: "I lived in Barcelona, which gave me a new perspective on work-life balance.",
        bgColor: "#4b0082",
        bossType: "Mech",
        waves: [
            { time: 500, type: 'fast', count: 8 },
            { time: 4000, type: 'tank', count: 4 },
            { time: 8000, type: 'wave', count: 8 },
            { time: 13000, type: 'fast', count: 6 }
        ],
        bossTime: 19000
    },
    {
        id: 5,
        title: "The Dream",
        clueTitle: "Goal & Personality",
        clueText: "To become a frontend developer or open a Korean restaurant in Barcelona! I prefer a relaxed lifestyle.",
        bgColor: "#8b0000",
        bossType: "FinalCore",
        waves: [
            { time: 1000, type: 'wave', count: 8 },
            { time: 4000, type: 'tank', count: 6 },
            { time: 8000, type: 'fast', count: 10 },
            { time: 12000, type: 'wave', count: 10 },
            { time: 16000, type: 'tank', count: 5 }
        ],
        bossTime: 22000
    }
];

export const finalSummary = `
- **Name**: Nakuny
- **Nationality/Location**: South Korea, Seoul
- **Skills**: Korean, English, Spanish, Frontend Dev
- **Experience**: Lived in Barcelona
- **Goal**: Open a Korean restaurant in Barcelona or become a developer there.`
