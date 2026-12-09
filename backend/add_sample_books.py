
from database import books_collection

books = [
    {
        "isbn": "9780131103627",
        "title": "The C Programming Language",
        "author": "Brian W. Kernighan and Dennis M. Ritchie",
        "publisher": "Prentice Hall",
        "category": "CSE",
        "description": "A classic introduction to the C programming language.",
        "keywords": ["C", "Programming", "Algorithms"]
    },
    {
        "isbn": "9780132350884",
        "title": "Clean Code",
        "author": "Robert C. Martin",
        "publisher": "Prentice Hall",
        "category": "CSE",
        "description": "A guide to writing readable and maintainable software.",
        "keywords": ["Software Engineering", "Clean Code", "Programming"]
    },
    {
        "isbn": "9780134685991",
        "title": "Effective Java",
        "author": "Joshua Bloch",
        "publisher": "Addison-Wesley",
        "category": "CSE",
        "description": "Best practices for Java programming.",
        "keywords": ["Java", "OOP", "Programming"]
    },
    {
        "isbn": "9780262033848",
        "title": "Introduction to Algorithms",
        "author": "Thomas H. Cormen",
        "publisher": "MIT Press",
        "category": "CSE",
        "description": "Comprehensive textbook on algorithms and data structures.",
        "keywords": ["Algorithms", "Data Structures", "CSE"]
    },
    {
        "isbn": "9780134093413",
        "title": "Computer Networking: A Top-Down Approach",
        "author": "James Kurose and Keith Ross",
        "publisher": "Pearson",
        "category": "CSE",
        "description": "Introduction to computer networking concepts and protocols.",
        "keywords": ["Networking", "TCP", "Internet"]
    },
    {
        "isbn": "9780135957059",
        "title": "Operating System Concepts",
        "author": "Abraham Silberschatz",
        "publisher": "Wiley",
        "category": "CSE",
        "description": "Fundamentals of operating systems.",
        "keywords": ["Operating Systems", "Processes", "Memory"]
    },
    {
        "isbn": "9780073523323",
        "title": "Database System Concepts",
        "author": "Abraham Silberschatz",
        "publisher": "McGraw Hill",
        "category": "CSE",
        "description": "Core concepts of database management systems.",
        "keywords": ["DBMS", "SQL", "Database"]
    },
    {
        "isbn": "9780132126953",
        "title": "Computer Organization and Design",
        "author": "David A. Patterson and John L. Hennessy",
        "publisher": "Morgan Kaufmann",
        "category": "CSE",
        "description": "Introduction to computer architecture and organization.",
        "keywords": ["Computer Architecture", "Processor", "Hardware"]
    },
    {
        "isbn": "9780262046305",
        "title": "Artificial Intelligence: A Modern Approach",
        "author": "Stuart Russell and Peter Norvig",
        "publisher": "Pearson",
        "category": "AIML",
        "description": "Comprehensive introduction to artificial intelligence.",
        "keywords": ["AI", "Machine Learning", "Search"]
    },
    {
        "isbn": "9780262035613",
        "title": "Deep Learning",
        "author": "Ian Goodfellow, Yoshua Bengio and Aaron Courville",
        "publisher": "MIT Press",
        "category": "AIML",
        "description": "Fundamentals and applications of deep learning.",
        "keywords": ["Deep Learning", "Neural Networks", "AI"]
    },
    {
        "isbn": "9780070428072",
        "title": "Pattern Recognition and Machine Learning",
        "author": "Christopher M. Bishop",
        "publisher": "Springer",
        "category": "AIML",
        "description": "Mathematical foundations of pattern recognition and machine learning.",
        "keywords": ["Machine Learning", "Pattern Recognition", "Statistics"]
    },
    {
        "isbn": "9780071154672",
        "title": "Data Mining: Concepts and Techniques",
        "author": "Jiawei Han, Micheline Kamber and Jian Pei",
        "publisher": "Morgan Kaufmann",
        "category": "AIML",
        "description": "Methods and techniques for discovering patterns in data.",
        "keywords": ["Data Mining", "Big Data", "Analytics"]
    },
    {
        "isbn": "9781491957660",
        "title": "Hands-On Machine Learning with Scikit-Learn and TensorFlow",
        "author": "Aurélien Géron",
        "publisher": "O'Reilly Media",
        "category": "AIML",
        "description": "Practical machine learning and deep learning projects.",
        "keywords": ["Python", "Scikit-Learn", "TensorFlow"]
    },
    {
        "isbn": "9780131101630",
        "title": "Fundamentals of Database Systems",
        "author": "Ramez Elmasri and Shamkant B. Navathe",
        "publisher": "Pearson",
        "category": "IT",
        "description": "Database design, relational models and database systems.",
        "keywords": ["Database", "SQL", "DBMS"]
    },
    {
        "isbn": "9780321125217",
        "title": "Software Engineering",
        "author": "Ian Sommerville",
        "publisher": "Pearson",
        "category": "IT",
        "description": "Principles and practices of software engineering.",
        "keywords": ["Software Engineering", "Testing", "Design"]
    },
    {
        "isbn": "9780201616224",
        "title": "The Pragmatic Programmer",
        "author": "Andrew Hunt and David Thomas",
        "publisher": "Addison-Wesley",
        "category": "IT",
        "description": "Practical techniques for professional software development.",
        "keywords": ["Programming", "Software Development", "Best Practices"]
    },
    {
        "isbn": "9780134494166",
        "title": "Computer Security: Principles and Practice",
        "author": "William Stallings and Lawrie Brown",
        "publisher": "Pearson",
        "category": "IT",
        "description": "Introduction to computer security principles and technologies.",
        "keywords": ["Cybersecurity", "Cryptography", "Security"]
    },
    {
        "isbn": "9780070700222",
        "title": "Digital Design",
        "author": "M. Morris Mano and Michael D. Ciletti",
        "publisher": "Pearson",
        "category": "ECE",
        "description": "Fundamentals of digital logic and circuit design.",
        "keywords": ["Digital Electronics", "Logic Gates", "Circuits"]
    },
    {
        "isbn": "9780132145213",
        "title": "Microelectronic Circuits",
        "author": "Adel S. Sedra and Kenneth C. Smith",
        "publisher": "Oxford University Press",
        "category": "ECE",
        "description": "Study of semiconductor devices and electronic circuits.",
        "keywords": ["Electronics", "Semiconductors", "Circuits"]
    },
    {
        "isbn": "9780133356038",
        "title": "Electronic Communication Systems",
        "author": "Kennedy and Davis",
        "publisher": "McGraw Hill",
        "category": "ECE",
        "description": "Fundamentals of analog and digital communication systems.",
        "keywords": ["Communication", "Signals", "Electronics"]
    },
    {
        "isbn": "9780073380494",
        "title": "Signals and Systems",
        "author": "Alan V. Oppenheim and Alan S. Willsky",
        "publisher": "Pearson",
        "category": "ECE",
        "description": "Analysis of continuous-time and discrete-time signals.",
        "keywords": ["Signals", "Systems", "DSP"]
    },
    {
        "isbn": "9780198074773",
        "title": "Electrical Technology",
        "author": "B. L. Theraja and A. K. Theraja",
        "publisher": "S. Chand",
        "category": "EEE",
        "description": "Fundamentals of electrical engineering and technology.",
        "keywords": ["Electrical", "Engineering", "Circuits"]
    },
    {
        "isbn": "9780071321204",
        "title": "Electric Machinery Fundamentals",
        "author": "Stephen J. Chapman",
        "publisher": "McGraw Hill",
        "category": "EEE",
        "description": "Principles of electrical machines and energy conversion.",
        "keywords": ["Electrical Machines", "Motors", "Generators"]
    },
    {
        "isbn": "9780073398143",
        "title": "Power System Analysis and Design",
        "author": "J. Duncan Glover",
        "publisher": "Cengage Learning",
        "category": "EEE",
        "description": "Analysis and design of electrical power systems.",
        "keywords": ["Power Systems", "Electricity", "Grid"]
    },
    {
        "isbn": "9780071077700",
        "title": "Principles of Power Systems",
        "author": "V. K. Mehta and Rohit Mehta",
        "publisher": "S. Chand",
        "category": "EEE",
        "description": "Introduction to generation, transmission and distribution of power.",
        "keywords": ["Power Generation", "Transmission", "Distribution"]
    },
    {
        "isbn": "9780073398204",
        "title": "Engineering Mechanics: Dynamics",
        "author": "J. L. Meriam and L. G. Kraige",
        "publisher": "Wiley",
        "category": "Mechanical",
        "description": "Principles of engineering dynamics and motion.",
        "keywords": ["Mechanics", "Dynamics", "Motion"]
    },
    {
        "isbn": "9780073398211",
        "title": "Engineering Mechanics: Statics",
        "author": "J. L. Meriam and L. G. Kraige",
        "publisher": "Wiley",
        "category": "Mechanical",
        "description": "Fundamentals of forces and equilibrium.",
        "keywords": ["Statics", "Forces", "Mechanics"]
    },
    {
        "isbn": "9780073398174",
        "title": "Shigley's Mechanical Engineering Design",
        "author": "Richard G. Budynas and J. Keith Nisbett",
        "publisher": "McGraw Hill",
        "category": "Mechanical",
        "description": "Design principles for mechanical components and systems.",
        "keywords": ["Machine Design", "Mechanical", "Engineering"]
    },
    {
        "isbn": "9780073398181",
        "title": "Thermodynamics: An Engineering Approach",
        "author": "Yunus A. Cengel and Michael A. Boles",
        "publisher": "McGraw Hill",
        "category": "Mechanical",
        "description": "Engineering applications of thermodynamics.",
        "keywords": ["Thermodynamics", "Heat", "Energy"]
    },
    {
        "isbn": "9780073398167",
        "title": "Fluid Mechanics",
        "author": "Frank M. White",
        "publisher": "McGraw Hill",
        "category": "Mechanical",
        "description": "Principles of fluid statics and fluid dynamics.",
        "keywords": ["Fluid Mechanics", "Flow", "Hydraulics"]
    },
    {
        "isbn": "9780073398188",
        "title": "Surveying",
        "author": "B. C. Punmia",
        "publisher": "Laxmi Publications",
        "category": "Civil",
        "description": "Surveying methods and instruments used in civil engineering.",
        "keywords": ["Surveying", "Land", "Measurements"]
    },
    {
        "isbn": "9780073398195",
        "title": "Reinforced Concrete Design",
        "author": "S. Unnikrishna Pillai and Devdas Menon",
        "publisher": "McGraw Hill",
        "category": "Civil",
        "description": "Design principles for reinforced concrete structures.",
        "keywords": ["Concrete", "Structural Engineering", "Civil"]
    },
    {
        "isbn": "9780073398201",
        "title": "Design of Steel Structures",
        "author": "N. Subramanian",
        "publisher": "Oxford University Press",
        "category": "Civil",
        "description": "Structural design of steel members and buildings.",
        "keywords": ["Steel", "Structures", "Design"]
    },
    {
        "isbn": "9780073398218",
        "title": "Soil Mechanics and Foundation Engineering",
        "author": "K. R. Arora",
        "publisher": "Standard Publishers",
        "category": "Civil",
        "description": "Soil properties and foundation engineering principles.",
        "keywords": ["Soil Mechanics", "Foundation", "Geotechnical"]
    },
    {
        "isbn": "9780073398225",
        "title": "Building Materials",
        "author": "S. K. Duggal",
        "publisher": "New Age International",
        "category": "Civil",
        "description": "Properties and applications of construction materials.",
        "keywords": ["Building Materials", "Construction", "Civil"]
    },
    {
        "isbn": "9780073398232",
        "title": "Engineering Mathematics",
        "author": "B. S. Grewal",
        "publisher": "Khanna Publishers",
        "category": "Common Engineering",
        "description": "Mathematical methods used in engineering disciplines.",
        "keywords": ["Mathematics", "Calculus", "Engineering"]
    },
    {
        "isbn": "9780073398249",
        "title": "Engineering Physics",
        "author": "H. K. Malik and A. K. Singh",
        "publisher": "McGraw Hill",
        "category": "Common Engineering",
        "description": "Physics concepts and applications for engineering students.",
        "keywords": ["Physics", "Engineering", "Mechanics"]
    }
]


def add_books():
    inserted = 0
    skipped = 0

    for book in books:
        existing = books_collection.find_one({"isbn": book["isbn"]})

        if existing:
            skipped += 1
        else:
            books_collection.insert_one(book)
            inserted += 1

    print("Book insertion completed.")
    print("Inserted:", inserted)
    print("Skipped (already existing):", skipped)
    print("Total books in database:", books_collection.count_documents({}))


if __name__ == "__main__":
    add_books()
