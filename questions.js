// Database of questions for the Interactive Quiz Application
// Categorized by Type, Category, and Difficulty

export const quizQuestions = {
  programming: {
    name: "💻 Programming",
    icon: "fa-code",
    color: "var(--primary-color)",
    easy: [
      {
        id: "p_e1",
        question: "Which of the following is NOT a JavaScript data type?",
        options: ["String", "Boolean", "Float", "Undefined"],
        correctIndex: 2,
        hint: "JavaScript represents decimal numbers under a single generic type.",
        explanation: "In JavaScript, numbers are double-precision 64-bit binary format IEEE 754 values (type 'number'). There is no separate 'Float' type."
      },
      {
        id: "p_e2",
        question: "What does HTML stand for?",
        options: [
          "Hyper Text Preprocessor",
          "Hyper Text Markup Language",
          "Hyper Text Multiple Language",
          "Hyper Tool Multi Language"
        ],
        correctIndex: 1,
        hint: "It defines the structural layout of a web page.",
        explanation: "HTML stands for Hyper Text Markup Language. It is the standard markup language for documents designed to be displayed in a web browser."
      },
      {
        id: "p_e3",
        question: "Which CSS property is used to change the text color of an element?",
        options: ["font-color", "text-color", "color", "background-color"],
        correctIndex: 2,
        hint: "It is a simple 5-letter property.",
        explanation: "The 'color' property in CSS specifies the foreground color of an element's text content."
      }
    ],
    medium: [
      {
        id: "p_m1",
        question: "What is the output of `console.log(typeof null)` in JavaScript?",
        options: ["'null'", "'object'", "'undefined'", "'boolean'"],
        correctIndex: 1,
        hint: "This is a famous JS bug/quirk that exists for backward compatibility.",
        explanation: "`typeof null` returns 'object'. This is a historical quirk in JavaScript from its first implementation, where values were represented as type tags + value."
      },
      {
        id: "p_m2",
        question: "What is the purpose of the 'git status' command?",
        options: [
          "To stage files for a commit",
          "To show the working tree status, showing modified, staged, and untracked files",
          "To upload local commits to a remote repository",
          "To initialize a brand new git repository"
        ],
        correctIndex: 1,
        hint: "It lists current edits relative to the HEAD commit.",
        explanation: "'git status' displays the state of the working directory and the staging area, letting you see which changes have been staged, which haven't, and which files aren't being tracked."
      },
      {
        id: "p_m3",
        question: "Which array method adds one or more elements to the end of an array and returns its new length?",
        options: ["push()", "pop()", "shift()", "unshift()"],
        correctIndex: 0,
        hint: "Think about push/pop stacks.",
        explanation: "The `push()` method adds elements to the end of an array. Conversely, `unshift()` adds to the beginning, `pop()` removes from the end, and `shift()` removes from the beginning."
      }
    ],
    hard: [
      {
        id: "p_h1",
        question: "What is a closure in JavaScript?",
        options: [
          "A method to terminate a running script execution",
          "A private function that cannot access global variables",
          "The combination of a function bundled together with references to its surrounding state (lexical environment)",
          "An HTML element closure tag"
        ],
        correctIndex: 2,
        hint: "It allows a nested function to remember and access variables from its outer scope even after the outer function has finished executing.",
        explanation: "A closure is created when an inner function is defined inside an outer function, giving the inner function access to the outer function's scope (variables)."
      },
      {
        id: "p_h2",
        question: "Which of the following describes Event Delegation in the browser DOM?",
        options: [
          "Attaching an event listener to the parent element instead of attaching to multiple child elements",
          "Passing events from a child element up to the global window context exclusively",
          "Cancelling all event listeners in a container element",
          "Delegating browser event parsing to a Web Worker thread"
        ],
        correctIndex: 0,
        hint: "It exploits event bubbling.",
        explanation: "Event delegation is a technique where you attach a single event listener to a parent element. Due to event bubbling, events fired on child elements bubble up and can be caught and handled by the parent listener."
      }
    ]
  },
  science: {
    name: "🧠 Science",
    icon: "fa-atom",
    color: "var(--success-color)",
    easy: [
      {
        id: "s_e1",
        question: "What is the closest planet to the Sun?",
        options: ["Venus", "Earth", "Mercury", "Mars"],
        correctIndex: 2,
        hint: "It is also the smallest planet in our solar system.",
        explanation: "Mercury is the closest planet to the Sun, orbiting it in just 88 Earth days."
      },
      {
        id: "s_e2",
        question: "What is the chemical formula for water?",
        options: ["CO2", "H2O", "O2", "NaCl"],
        correctIndex: 1,
        hint: "Two hydrogen atoms and one oxygen atom.",
        explanation: "Water consists of hydrogen and oxygen in a 2:1 ratio, giving it the chemical formula H2O."
      }
    ],
    medium: [
      {
        id: "s_m1",
        question: "Which gas makes up the majority of Earth's atmosphere?",
        options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Argon"],
        correctIndex: 2,
        hint: "It makes up roughly 78% of our atmosphere, while Oxygen is about 21%.",
        explanation: "Nitrogen (N2) is the most abundant gas in the atmosphere, accounting for approximately 78.08%."
      },
      {
        id: "s_m2",
        question: "How long does it take for light from the Sun to reach Earth?",
        options: ["8 seconds", "8 minutes", "8 hours", "Instantly"],
        correctIndex: 1,
        hint: "It is about 500 seconds.",
        explanation: "At the speed of light, it takes roughly 8 minutes and 20 seconds (approx 8.3 minutes) for light to travel the average distance from the Sun to the Earth."
      }
    ],
    hard: [
      {
        id: "s_h1",
        question: "What is the primary function of mitochondria in eukaryotic cells?",
        options: [
          "Protein synthesis",
          "DNA replication",
          "Cellular respiration and ATP production",
          "Waste degradation"
        ],
        correctIndex: 2,
        hint: "Known as the powerhouse of the cell.",
        explanation: "Mitochondria generate most of the cell's supply of adenosine triphosphate (ATP), which is used as a source of chemical energy."
      },
      {
        id: "s_h2",
        question: "According to Einstein's Theory of Special Relativity, what happens to time for an object moving close to the speed of light relative to a stationary observer?",
        options: [
          "Time speeds up (Time Acceleration)",
          "Time slows down (Time Dilation)",
          "Time flows backward",
          "Time flow remains completely unchanged"
        ],
        correctIndex: 1,
        hint: "Moving clocks run slow.",
        explanation: "Time dilation occurs: time flows slower for the fast-moving observer from the perspective of the stationary observer."
      }
    ]
  },
  history: {
    name: "📖 History",
    icon: "fa-book-open",
    color: "var(--accent-purple)",
    easy: [
      {
        id: "h_e1",
        question: "Who was the first President of the United States?",
        options: ["Thomas Jefferson", "George Washington", "Abraham Lincoln", "John Adams"],
        correctIndex: 1,
        hint: "His face is on the US one-dollar bill.",
        explanation: "George Washington served as the first President of the United States from 1789 to 1797."
      },
      {
        id: "h_e2",
        question: "In which year did the Titanic sink?",
        options: ["1912", "1905", "1923", "1898"],
        correctIndex: 0,
        hint: "It sank in April of the decade World War I began.",
        explanation: "The Titanic struck an iceberg and sank on its maiden voyage on April 15, 1912."
      }
    ],
    medium: [
      {
        id: "h_m1",
        question: "Which empire was ruled by Julius Caesar?",
        options: ["Greek Empire", "Roman Empire", "Ottoman Empire", "Persian Empire"],
        correctIndex: 1,
        hint: "Think of Rome, Italy.",
        explanation: "Julius Caesar was a Roman general and statesman who played a critical role in the events that led to the demise of the Roman Republic and the rise of the Roman Empire."
      },
      {
        id: "h_m2",
        question: "Who was the primary author of the Declaration of Independence?",
        options: ["Benjamin Franklin", "John Adams", "Thomas Jefferson", "Alexander Hamilton"],
        correctIndex: 2,
        hint: "He became the third US President.",
        explanation: "Thomas Jefferson draft the document, which was approved by the Second Continental Congress on July 4, 1776."
      }
    ],
    hard: [
      {
        id: "h_h1",
        question: "The Peace of Westphalia in 1648 ended which major European conflict?",
        options: [
          "The Napoleonic Wars",
          "The Thirty Years' War",
          "The Hundred Years' War",
          "The War of the Spanish Succession"
        ],
        correctIndex: 1,
        hint: "It was a religious conflict in Central Europe lasting from 1618 to 1648.",
        explanation: "The Peace of Westphalia comprised peace treaties signed in 1648, ending the Thirty Years' War in the Holy Roman Empire."
      }
    ]
  },
  gk: {
    name: "🌍 General Knowledge",
    icon: "fa-globe",
    color: "var(--accent-orange)",
    easy: [
      {
        id: "g_e1",
        question: "Which is the largest ocean on Earth?",
        options: ["Atlantic Ocean", "Indian Ocean", "Southern Ocean", "Pacific Ocean"],
        correctIndex: 3,
        hint: "It covers more area than all of Earth's landmass combined.",
        explanation: "The Pacific Ocean is the largest and deepest of Earth's oceanic divisions, extending from the Arctic Ocean in the north to the Southern Ocean in the south."
      },
      {
        id: "g_e2",
        question: "What is the capital city of France?",
        options: ["London", "Berlin", "Paris", "Rome"],
        correctIndex: 2,
        hint: "Home of the Eiffel Tower.",
        explanation: "Paris is the capital and most populous city of France, situated on the Seine River."
      }
    ],
    medium: [
      {
        id: "g_m1",
        question: "Which country is home to the Kangaroo?",
        options: ["South Africa", "Australia", "New Zealand", "Brazil"],
        correctIndex: 1,
        hint: "The land 'Down Under'.",
        explanation: "Kangaroos are indigenous to the continent of Australia, where they are a prominent national symbol."
      },
      {
        id: "g_m2",
        question: "What is the tallest mountain on Earth?",
        options: ["Mount K2", "Mount Kilimanjaro", "Mount Everest", "Mount Denali"],
        correctIndex: 2,
        hint: "Located in the Himalayas on the Nepal-China border.",
        explanation: "Mount Everest is Earth's highest mountain above sea level, located in the Mahalangur Himal sub-range of the Himalayas. Its height is 8,848.86 meters."
      }
    ],
    hard: [
      {
        id: "g_h1",
        question: "Which landlocked country is entirely surrounded by South Africa?",
        options: ["Swaziland (Eswatini)", "Lesotho", "Botswana", "Zimbabwe"],
        correctIndex: 1,
        hint: "It is an enclaved kingdom in the sky.",
        explanation: "Lesotho is an enclaved country entirely surrounded by its only neighboring country, South Africa."
      }
    ]
  },
  audioPuzzles: {
    name: "🔊 Audio Puzzles",
    icon: "fa-volume-up",
    color: "var(--accent-pink)",
    easy: [
      {
        id: "a_e1",
        type: "audio_guess",
        question: "Listen to this synth sound. Is the pitch frequency Rising (ascending), Falling (descending), or Static (flat)?",
        audioPattern: "ascending", // app.js will play a ramp up frequency
        options: ["Rising Pitch", "Falling Pitch", "Static Pitch"],
        correctIndex: 0,
        hint: "Listen to the start versus the end of the tone. It goes up.",
        explanation: "The sound generator synthesized a frequency sweeping from 300Hz up to 900Hz, representing a rising pitch."
      },
      {
        id: "a_e2",
        type: "audio_guess",
        question: "Listen to this note pattern. Is it playing a Major Triad chord (cheerful/bright) or a Minor Triad chord (sad/mysterious)?",
        audioPattern: "major", // plays C4, E4, G4 sequentially and together
        options: ["Major Chord (Cheerful)", "Minor Chord (Sad/Tense)"],
        correctIndex: 0,
        hint: "Think of positive, bright melodies.",
        explanation: "The notes generated are C4 (261.63Hz), E4 (329.63Hz), and G4 (392.00Hz), which together form a C Major triad."
      }
    ],
    medium: [
      {
        id: "a_m1",
        type: "audio_guess",
        question: "Listen to this rhythm. Is the beat playing in Double Time (Fast, double tempo) or Half Time (Slow, half tempo)?",
        audioPattern: "doubleTime", // plays beats fast
        options: ["Double Time (Fast)", "Half Time (Slow)"],
        correctIndex: 0,
        hint: "Count the rate of clicks per second.",
        explanation: "The rhythm generated clicked at 4 beats per second (240 BPM), representing a double-time rate."
      }
    ],
    hard: [
      {
        id: "a_h1",
        type: "audio_guess",
        question: "Listen to this note chord sequence. Which classic interval is this?",
        audioPattern: "octave", // plays C4 then C5
        options: ["Perfect Fourth", "Perfect Fifth", "Octave", "Major Third"],
        correctIndex: 2,
        hint: "The second note is the exact same pitch character but twice the frequency.",
        explanation: "The sequence plays C4 (261.63Hz) followed by C5 (523.25Hz), which is a 1:2 frequency ratio, representing a perfect octave."
      }
    ]
  },
  dragMatchPuzzles: {
    name: "🧩 Drag Match Puzzles",
    icon: "fa-puzzle-piece",
    color: "var(--accent-cyan)",
    easy: [
      {
        id: "d_e1",
        type: "matching",
        question: "Match the following Tech Capitals to their corresponding Countries:",
        pairs: [
          { item: "Silicon Valley", match: "USA" },
          { item: "Bengaluru", match: "India" },
          { item: "Tokyo", match: "Japan" },
          { item: "Shenzhen", match: "China" }
        ],
        hint: "Think about which cities reside in Asia versus North America.",
        explanation: "Silicon Valley is in the USA, Bengaluru is the tech hub of India, Tokyo is the capital of Japan, and Shenzhen is a major technology hub in China."
      }
    ],
    medium: [
      {
        id: "d_m1",
        type: "ordering",
        question: "Arrange these HTML tags in the correct nesting order from outermost to innermost for a valid webpage structure:",
        items: ["<html>", "<body>", "<main>", "<h1>"],
        correctOrder: ["<html>", "<body>", "<main>", "<h1>"],
        hint: "The main page content resides in body, structural containers go inside the body, and heading tags represent headers inside containers.",
        explanation: "A standard semantic layout places <html> as the root, containing <body>, which contains layout elements like <main>, which finally contain text tags like <h1>."
      }
    ],
    hard: [
      {
        id: "d_h1",
        type: "ordering",
        question: "Order these units of computer storage from SMALLEST to LARGEST capacity:",
        items: ["Kilobyte (KB)", "Megabyte (MB)", "Gigabyte (GB)", "Terabyte (TB)"],
        correctOrder: ["Kilobyte (KB)", "Megabyte (MB)", "Gigabyte (GB)", "Terabyte (TB)"],
        hint: "A Megabyte holds about 1000 Kilobytes, a Gigabyte holds 1000 Megabytes, etc.",
        explanation: "The correct size ordering is KB (10^3 bytes) < MB (10^6 bytes) < GB (10^9 bytes) < TB (10^12 bytes)."
      }
    ]
  }
};
