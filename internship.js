const bcrypt = require('bcryptjs');
const { queryOne, runQuery } = require('./db');

function seedDatabase() {
    const existingUsers = queryOne('SELECT COUNT(*) AS cnt FROM users');
    if (existingUsers && existingUsers.cnt > 0) {
        return;
    }

    console.log('Seeding Kingston College FESTOBER database...');

    // 1. Roles
    const roles = [
        ['admin', 'Full festival administration, event, finance, food, schedule, and certificate control'],
        ['coordinator', 'Assigned event management, participant verification, check-in, and winner submission'],
        ['participant', 'Event registration, team setup, online fee payment, pass download, and certificates'],
        ['audience', 'Schedule browsing, favourite events, reminders, food pre-order, and live announcements'],
    ];
    for (const [name, desc] of roles) {
        runQuery('INSERT OR IGNORE INTO roles (name, description) VALUES (?, ?)', [name, desc]);
    }

    // 2. Users
    const hashAdmin = bcrypt.hashSync('Admin@123', 10);
    const hashCoord = bcrypt.hashSync('Coord@123', 10);
    const hashPass = bcrypt.hashSync('Pass@123', 10);

    const insertUser = (fullName, email, hash, mobile, college, dept, year, role) => {
        const res = runQuery(
            `INSERT INTO users (full_name, email, password_hash, mobile, college_name, department, year_of_study, role_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [fullName, email, hash, mobile, college, dept, year, role]
        );
        return Number(res.lastInsertRowid);
    };

    const adminId = insertUser('Dr. Kavitha Raman', 'admin@kingston.edu', hashAdmin, '+91 98400 11223', 'Kingston College', 'Management', 'Convener', 'admin');
    const techCoordId = insertUser('Priya Nair', 'priya.coord@kingston.edu', hashCoord, '+91 98765 43201', 'Kingston College', 'Computer Science', 'Lead Coordinator', 'coordinator');
    const cultCoordId = insertUser('Arjun Menon', 'arjun.coord@kingston.edu', hashCoord, '+91 98765 43202', 'Kingston College', 'Performing Arts', 'Cultural Head', 'coordinator');
    const nonTechCoordId = insertUser('Sneha Kapoor', 'sneha.coord@kingston.edu', hashCoord, '+91 98765 43203', 'Kingston College', 'Visual Media', 'Creative Lead', 'coordinator');
    const gameCoordId = insertUser('Rahul Verma', 'rahul.coord@kingston.edu', hashCoord, '+91 98765 43204', 'Kingston College', 'IT & Esports', 'Arena Lead', 'coordinator');

    const part1Id = insertUser('Aarav Sharma', 'aarav@student.kingston.edu', hashPass, '+91 98401 55667', 'Kingston College', 'Computer Science', '3rd Year', 'participant');
    const part2Id = insertUser('Diya Krishnan', 'diya@student.veltech.edu', hashPass, '+91 98402 77889', 'VelTech Institute', 'Electronics & Comm', '2nd Year', 'participant');
    const aud1Id = insertUser('Meera Nair', 'meera@guest.kingston.edu', hashPass, '+91 98403 33445', 'Kingston College', 'BBA', '1st Year', 'audience');

    // Coordinator details
    const coordRows = [
        [techCoordId, 'Technical Events Lead', 'Computer Science', '+91 98765 43201', 'Handles coding, hackathon, expo, and technical quiz operations.'],
        [cultCoordId, 'Cultural Stage Head', 'Performing Arts', '+91 98765 43202', 'Directs main-stage dance, music, drama, and fashion show productions.'],
        [nonTechCoordId, 'Creative & Non-Tech Lead', 'Visual Media', '+91 98765 43203', 'Supervises campus treasure hunts, short films, photography, and fun zones.'],
        [gameCoordId, 'Esports & Gaming Coordinator', 'IT & Esports', '+91 98765 43204', 'Manages LAN & mobile esports brackets, FIFA consoles, and chess boards.'],
    ];
    for (const row of coordRows) {
        runQuery('INSERT INTO coordinators (user_id, designation, department, contact_phone, bio) VALUES (?, ?, ?, ?, ?)', row);
    }

    // 3. Events (All 24 required events with unique local real photographs)
    const eventsData = [
        // TECHNICAL (6)
        {
            title: 'Coding Competition',
            slug: 'coding-competition',
            category: 'Technical',
            description: 'Test your algorithmic mastery and speed in two intense rounds of competitive programming across C++, Java, and Python.',
            rules: '1. Individual participation only.\n2. Round 1: 30-min MCQ & output prediction.\n3. Round 2: 90-min 4-problem coding sprint.\n4. Plagiarism or AI code generation leads to instant disqualification.',
            participation_type: 'Individual',
            max_team_members: 1,
            registration_fee: 150,
            prize_first: '₹8,000 + Gold Trophy',
            prize_second: '₹4,500 + Silver Medal',
            prize_third: '₹2,000 + Certificate',
            event_date: '2026-12-18',
            start_time: '10:30',
            end_time: '12:30',
            venue: 'Turing Computer Lab 1',
            coordinator_id: techCoordId,
            total_slots: 80,
            image_url: '/images/events/coding.jpg',
            status: 'Upcoming',
            is_featured: 1,
        },
        {
            title: 'Hackathon',
            slug: 'hackathon',
            category: 'Technical',
            description: 'A high-energy 10-hour campus product buildathon! Ideate, prototype, and pitch real-world AI, FinTech, or Smart Campus solutions.',
            rules: '1. Teams of 2 to 4 members.\n2. Bring your own laptops and chargers.\n3. Problem statements unveiled at kickoff.\n4. Working prototype + 5-min pitch required at finale.',
            participation_type: 'Group',
            max_team_members: 4,
            registration_fee: 400,
            prize_first: '₹20,000 + Internship Fast-Track',
            prize_second: '₹10,000 + Trophy',
            prize_third: '₹5,000 + Swag Kit',
            event_date: '2026-12-18',
            start_time: '09:30',
            end_time: '19:30',
            venue: 'Innovation & Incubation Hub',
            coordinator_id: techCoordId,
            total_slots: 40,
            image_url: '/images/events/hackathon.jpg',
            status: 'Upcoming',
            is_featured: 1,
        },
        {
            title: 'Paper Presentation',
            slug: 'paper-presentation',
            category: 'Technical',
            description: 'Present original research papers on Emerging AI, Cybersecurity, Green Computing, or Quantum Systems before an academic jury.',
            rules: '1. Max 2 presenters per paper.\n2. IEEE format abstract submitted prior.\n3. 8 minutes presentation + 3 minutes Q&A.\n4. Bring slides on USB & PDF backup.',
            participation_type: 'Group',
            max_team_members: 2,
            registration_fee: 200,
            prize_first: '₹6,000 + Best Paper Award',
            prize_second: '₹3,500 + Medal',
            prize_third: '₹1,500 + Certificate',
            event_date: '2026-12-19',
            start_time: '10:00',
            end_time: '12:30',
            venue: 'Ramanujan Seminar Hall',
            coordinator_id: techCoordId,
            total_slots: 45,
            image_url: '/images/events/paper.jpg',
            status: 'Upcoming',
            is_featured: 0,
        },
        {
            title: 'Project Expo',
            slug: 'project-expo',
            category: 'Technical',
            description: 'Showcase working hardware prototypes, IoT builds, robotics models, and full-stack software products to industry judges.',
            rules: '1. Teams of up to 3 members.\n2. Table and 230V power outlet provided.\n3. Live working demonstration mandatory.\n4. Judges evaluate innovation, utility, and execution.',
            participation_type: 'Group',
            max_team_members: 3,
            registration_fee: 300,
            prize_first: '₹12,000 + Innovation Shield',
            prize_second: '₹6,500 + Trophy',
            prize_third: '₹3,000 + Certificate',
            event_date: '2026-12-19',
            start_time: '13:30',
            end_time: '16:30',
            venue: 'Engineering Atrium',
            coordinator_id: techCoordId,
            total_slots: 35,
            image_url: '/images/events/expo.png',
            status: 'Upcoming',
            is_featured: 0,
        },
        {
            title: 'Technical Quiz',
            slug: 'technical-quiz',
            category: 'Technical',
            description: 'Rapid-fire buzzer battles spanning computer architecture, cloud tech, tech founders, AI milestones, and logical puzzles.',
            rules: '1. Teams of 2 members.\n2. Prelims written round followed by top-6 stage buzzer finale.\n3. Electronic gadgets strictly prohibited during rounds.',
            participation_type: 'Group',
            max_team_members: 2,
            registration_fee: 150,
            prize_first: '₹5,000 + Trophy',
            prize_second: '₹3,000 + Medal',
            prize_third: '₹1,500 + Certificate',
            event_date: '2026-12-20',
            start_time: '10:00',
            end_time: '12:00',
            venue: 'Ramanujan Seminar Hall',
            coordinator_id: techCoordId,
            total_slots: 60,
            image_url: '/images/events/techquiz.jpg',
            status: 'Upcoming',
            is_featured: 0,
        },
        {
            title: 'Debugging Competition',
            slug: 'debugging-competition',
            category: 'Technical',
            description: 'Hunt down sneaky memory leaks, race conditions, and logic bugs across legacy C, Python, and JavaScript codebases under pressure.',
            rules: '1. Individual participation.\n2. 60 minutes to resolve 8 buggy modules.\n3. Passing all hidden test cases determines leaderboard rank.',
            participation_type: 'Individual',
            max_team_members: 1,
            registration_fee: 100,
            prize_first: '₹4,500 + Trophy',
            prize_second: '₹2,500 + Medal',
            prize_third: '₹1,000 + Certificate',
            event_date: '2026-12-18',
            start_time: '14:00',
            end_time: '15:30',
            venue: 'Turing Computer Lab 2',
            coordinator_id: techCoordId,
            total_slots: 70,
            image_url: '/images/events/debugging.jpg',
            status: 'Completed',
            is_featured: 0,
        },

        // CULTURAL (7)
        {
            title: 'Solo Dance',
            slug: 'solo-dance',
            category: 'Cultural',
            description: 'Own the spotlight! Classical, contemporary, hip-hop, or freestyle solo dancers battle for the FESTOBER Crown.',
            rules: '1. Time limit: 3 to 5 minutes.\n2. Audio track in MP3 submitted 2 hours before slot.\n3. Props allowed if non-hazardous and cleared by stage crew.',
            participation_type: 'Individual',
            max_team_members: 1,
            registration_fee: 200,
            prize_first: '₹8,000 + Crown Trophy',
            prize_second: '₹4,500 + Medal',
            prize_third: '₹2,000 + Certificate',
            event_date: '2026-12-18',
            start_time: '16:00',
            end_time: '18:00',
            venue: 'Kingston Main Open-Air Stage',
            coordinator_id: cultCoordId,
            total_slots: 50,
            image_url: '/images/events/solodance.jpg',
            status: 'Upcoming',
            is_featured: 1,
        },
        {
            title: 'Group Dance',
            slug: 'group-dance',
            category: 'Cultural',
            description: 'The flagship dance showdown! Synchronized crews bring explosive choreography, formations, and stage energy to Kingston Main Stage.',
            rules: '1. Team size: 5 to 12 dancers.\n2. Performance duration: 5 to 7 minutes.\n3. Costume, sync, energy, and choreography carry equal weight.',
            participation_type: 'Group',
            max_team_members: 12,
            registration_fee: 600,
            prize_first: '₹25,000 + Championship Cup',
            prize_second: '₹12,000 + Trophy',
            prize_third: '₹6,000 + Medal',
            event_date: '2026-12-19',
            start_time: '17:30',
            end_time: '20:00',
            venue: 'Kingston Main Open-Air Stage',
            coordinator_id: cultCoordId,
            total_slots: 24,
            image_url: '/images/events/groupdance.jpg',
            status: 'Upcoming',
            is_featured: 1,
        },
        {
            title: 'Singing Competition',
            slug: 'singing-competition',
            category: 'Cultural',
            description: 'Voice of FESTOBER! Acoustic, semi-classical, indie pop, and playback vocalists perform live before celebrity music judges.',
            rules: '1. Solo vocal performance (karaoke or 1 live accompanist).\n2. Duration: max 4 minutes.\n3. Auto-tune or pre-recorded lead vocals prohibited.',
            participation_type: 'Individual',
            max_team_members: 1,
            registration_fee: 180,
            prize_first: '₹7,000 + Studio Mic Kit',
            prize_second: '₹4,000 + Trophy',
            prize_third: '₹2,000 + Certificate',
            event_date: '2026-12-18',
            start_time: '13:30',
            end_time: '15:45',
            venue: 'Symphony Auditorium',
            coordinator_id: cultCoordId,
            total_slots: 55,
            image_url: '/images/events/singing.jpg',
            status: 'Ongoing',
            is_featured: 1,
        },
        {
            title: 'Fashion Show',
            slug: 'fashion-show',
            category: 'Cultural',
            description: 'Glamour, theme storytelling, and haute couture hit the Kingston Runway! Walk the ramp with confidence and creative styling.',
            rules: '1. Team of 6 to 10 models + 2 designers.\n2. Theme: "Neon Heritage" or "Cyber Couture".\n3. Max 8 minutes including intro narration.',
            participation_type: 'Group',
            max_team_members: 10,
            registration_fee: 700,
            prize_first: '₹22,000 + Runway Trophy',
            prize_second: '₹11,000 + Sash & Medal',
            prize_third: '₹5,000 + Certificate',
            event_date: '2026-12-20',
            start_time: '17:00',
            end_time: '19:00',
            venue: 'Kingston Main Open-Air Stage',
            coordinator_id: cultCoordId,
            total_slots: 18,
            image_url: '/images/events/fashion.jpg',
            status: 'Upcoming',
            is_featured: 1,
        },
        {
            title: 'Drama',
            slug: 'drama',
            category: 'Cultural',
            description: 'Stage play competition celebrating powerful storytelling, expressive acting, lighting cues, and social themes.',
            rules: '1. Cast & crew up to 8 members.\n2. Max 12 minutes including stage setup.\n3. English, Tamil, or Hindi scripts allowed.',
            participation_type: 'Group',
            max_team_members: 8,
            registration_fee: 450,
            prize_first: '₹12,000 + Best Production',
            prize_second: '₹6,000 + Trophy',
            prize_third: '₹3,000 + Certificate',
            event_date: '2026-12-19',
            start_time: '11:00',
            end_time: '13:30',
            venue: 'Symphony Auditorium',
            coordinator_id: cultCoordId,
            total_slots: 20,
            image_url: '/images/events/drama.jpg',
            status: 'Upcoming',
            is_featured: 0,
        },
        {
            title: 'Mime',
            slug: 'mime',
            category: 'Cultural',
            description: 'Speak without words! Teams craft gripping visual narratives through synchronized movement, expressions, and sound effects.',
            rules: '1. Team of 3 to 6 performers.\n2. No spoken dialogue or lyrics in background track.\n3. Classic white/black costume encouraged; 6-min limit.',
            participation_type: 'Group',
            max_team_members: 6,
            registration_fee: 300,
            prize_first: '₹8,000 + Trophy',
            prize_second: '₹4,500 + Medal',
            prize_third: '₹2,000 + Certificate',
            event_date: '2026-12-19',
            start_time: '14:00',
            end_time: '16:00',
            venue: 'Symphony Auditorium',
            coordinator_id: cultCoordId,
            total_slots: 25,
            image_url: '/images/events/mime.jpg',
            status: 'Upcoming',
            is_featured: 0,
        },
        {
            title: 'Instrumental Music',
            slug: 'instrumental-music',
            category: 'Cultural',
            description: 'Acoustic guitars, violins, keyboards, flutes, and percussion collide in an electrifying live instrumental showcase.',
            rules: '1. Individual or duo performance.\n2. Bring your own instruments (drum kit & amps provided).\n3. Max 5 minutes performance time.',
            participation_type: 'Individual',
            max_team_members: 2,
            registration_fee: 200,
            prize_first: '₹7,000 + Trophy',
            prize_second: '₹4,000 + Medal',
            prize_third: '₹2,000 + Certificate',
            event_date: '2026-12-20',
            start_time: '13:00',
            end_time: '15:00',
            venue: 'Symphony Auditorium',
            coordinator_id: cultCoordId,
            total_slots: 40,
            image_url: '/images/events/instrumental.jpg',
            status: 'Upcoming',
            is_featured: 0,
        },

        // NON-TECHNICAL (6)
        {
            title: 'Photography',
            slug: 'photography',
            category: 'Non-Technical',
            description: 'Capture the raw colours, candid smiles, and golden-hour magic of FESTOBER on campus with DSLR or smartphone.',
            rules: '1. Individual event.\n2. Theme announced at briefing.\n3. Only basic colour grading allowed; EXIF metadata verified.',
            participation_type: 'Individual',
            max_team_members: 1,
            registration_fee: 100,
            prize_first: '₹4,000 + Camera Gear Voucher',
            prize_second: '₹2,000 + Trophy',
            prize_third: '₹1,000 + Certificate',
            event_date: '2026-12-18',
            start_time: '11:00',
            end_time: '16:00',
            venue: 'Kingston Campus & Quad',
            coordinator_id: nonTechCoordId,
            total_slots: 80,
            image_url: '/images/events/photography.jpg',
            status: 'Ongoing',
            is_featured: 0,
        },
        {
            title: 'Treasure Hunt',
            slug: 'treasure-hunt',
            category: 'Non-Technical',
            description: 'Crack cryptic campus riddles, decode QR checkpoints, and outrun rival squads to unlock the FESTOBER Golden Chest!',
            rules: '1. Teams of 3 to 4 members.\n2. Complete all 7 campus clues in sequence.\n3. Tampering with clues or entering restricted labs leads to disqualification.',
            participation_type: 'Group',
            max_team_members: 4,
            registration_fee: 250,
            prize_first: '₹6,000 + Golden Chest',
            prize_second: '₹3,000 + Trophy',
            prize_third: '₹1,500 + Goodies',
            event_date: '2026-12-19',
            start_time: '10:30',
            end_time: '13:00',
            venue: 'Central Heritage Lawn',
            coordinator_id: nonTechCoordId,
            total_slots: 45,
            image_url: '/images/events/treasurehunt.jpg',
            status: 'Upcoming',
            is_featured: 1,
        },
        {
            title: 'Quiz Competition',
            slug: 'quiz-competition',
            category: 'Non-Technical',
            description: 'General awareness, pop culture, sports, cinema, music, and current affairs collide in Kingston College’s ultimate brain battle.',
            rules: '1. Teams of 2 members.\n2. 25-question written prelims + audio-visual finale.\n3. Tie-breakers resolved via sudden-death rapid fire.',
            participation_type: 'Group',
            max_team_members: 2,
            registration_fee: 120,
            prize_first: '₹4,500 + Trophy',
            prize_second: '₹2,500 + Medal',
            prize_third: '₹1,200 + Certificate',
            event_date: '2026-12-19',
            start_time: '14:30',
            end_time: '16:30',
            venue: 'Tagore Lecture Theatre',
            coordinator_id: nonTechCoordId,
            total_slots: 60,
            image_url: '/images/events/quiz.jpg',
            status: 'Upcoming',
            is_featured: 0,
        },
        {
            title: 'Poster Designing',
            slug: 'poster-designing',
            category: 'Non-Technical',
            description: 'Express visual storytelling through hand-painted art or digital graphic posters on festival sustainability and campus unity.',
            rules: '1. Individual participation.\n2. A3 sheets provided for hand art; bring laptop for digital track.\n3. Time limit: 2 hours; no stock templates.',
            participation_type: 'Individual',
            max_team_members: 1,
            registration_fee: 100,
            prize_first: '₹3,500 + Art Kit',
            prize_second: '₹2,000 + Medal',
            prize_third: '₹1,000 + Certificate',
            event_date: '2026-12-18',
            start_time: '11:00',
            end_time: '13:00',
            venue: 'Fine Arts Studio',
            coordinator_id: nonTechCoordId,
            total_slots: 50,
            image_url: '/images/events/poster.jpg',
            status: 'Completed',
            is_featured: 0,
        },
        {
            title: 'Short Film',
            slug: 'short-film',
            category: 'Non-Technical',
            description: 'Screen compelling 5–10 minute original short films with powerful cinematography, sound design, and storytelling.',
            rules: '1. Team of up to 5 crew members.\n2. Duration: 4 to 10 mins including credits.\n3. Original content only; English subtitles required.',
            participation_type: 'Group',
            max_team_members: 5,
            registration_fee: 300,
            prize_first: '₹10,000 + Golden Reel',
            prize_second: '₹5,000 + Best Editing',
            prize_third: '₹2,500 + Certificate',
            event_date: '2026-12-20',
            start_time: '10:30',
            end_time: '13:00',
            venue: 'Media Screening Room',
            coordinator_id: nonTechCoordId,
            total_slots: 30,
            image_url: '/images/events/shortfilm.jpg',
            status: 'Upcoming',
            is_featured: 0,
        },
        {
            title: 'Fun Games',
            slug: 'fun-games',
            category: 'Non-Technical',
            description: 'Minute-to-win-it carnival, tug of war, balloon blitz, dart challenges, and human foosball for non-stop laughter!',
            rules: '1. Open to individuals and pairs.\n2. Multiple mini-rounds across the Fun Zone.\n3. Highest cumulative points win daily hampers.',
            participation_type: 'Individual',
            max_team_members: 2,
            registration_fee: 80,
            prize_first: '₹3,000 + Gift Hamper',
            prize_second: '₹1,500 + Food Coupons',
            prize_third: '₹800 + Goodies',
            event_date: '2026-12-20',
            start_time: '11:00',
            end_time: '15:30',
            venue: 'Carnival Fun Zone Lawn',
            coordinator_id: nonTechCoordId,
            total_slots: 120,
            image_url: '/images/events/fungames.jpg',
            status: 'Upcoming',
            is_featured: 0,
        },

        // GAMING (5)
        {
            title: 'BGMI',
            slug: 'bgmi',
            category: 'Gaming',
            description: 'Battlegrounds Mobile India squad showdown! Drop into Erangel & Miramar in custom rooms for chicken-dinner supremacy.',
            rules: '1. 4-player Squad mandatory.\n2. No emulators, triggers, or third-party hacks.\n3. Bring your own mobile device and charger; campus Wi-Fi provided.',
            participation_type: 'Group',
            max_team_members: 4,
            registration_fee: 400,
            prize_first: '₹15,000 + Esports Cup',
            prize_second: '₹7,500 + Gaming Peripherals',
            prize_third: '₹3,500 + Medal',
            event_date: '2026-12-18',
            start_time: '13:00',
            end_time: '17:30',
            venue: 'Esports Arena Block C',
            coordinator_id: gameCoordId,
            total_slots: 32,
            image_url: '/images/events/bgmi.jpg',
            status: 'Upcoming',
            is_featured: 1,
        },
        {
            title: 'Free Fire',
            slug: 'free-fire',
            category: 'Gaming',
            description: 'Fast-paced 4v4 Clash Squad and Bermuda battle royale brackets with live spectator screen casting!',
            rules: '1. Squad of 4 players.\n2. Standard tournament gun-skin balance rules apply.\n3. Toxic chat or teaming results in immediate ban.',
            participation_type: 'Group',
            max_team_members: 4,
            registration_fee: 320,
            prize_first: '₹10,000 + Trophy',
            prize_second: '₹5,000 + Medal',
            prize_third: '₹2,500 + Certificate',
            event_date: '2026-12-19',
            start_time: '10:00',
            end_time: '14:00',
            venue: 'Esports Arena Block C',
            coordinator_id: gameCoordId,
            total_slots: 32,
            image_url: '/images/events/freefire.jpg',
            status: 'Upcoming',
            is_featured: 0,
        },
        {
            title: 'FIFA',
            slug: 'fifa',
            category: 'Gaming',
            description: '1v1 EA Sports FC / FIFA knockout tournament on PS5 big screens. Pick your club and score your way to glory!',
            rules: '1. Individual 1v1 knockout.\n2. 5-minute halves; Legacy defending disallowed.\n3. PS5 DualSense controllers provided at arena.',
            participation_type: 'Individual',
            max_team_members: 1,
            registration_fee: 150,
            prize_first: '₹6,000 + Golden Boot',
            prize_second: '₹3,000 + Trophy',
            prize_third: '₹1,500 + Certificate',
            event_date: '2026-12-19',
            start_time: '14:30',
            end_time: '18:00',
            venue: 'Console Lounge C-102',
            coordinator_id: gameCoordId,
            total_slots: 64,
            image_url: '/images/events/fifa.jpg',
            status: 'Upcoming',
            is_featured: 0,
        },
        {
            title: 'Chess',
            slug: 'chess',
            category: 'Gaming',
            description: 'FIDE-inspired Swiss rapid chess championship! Outthink opponents in 15+5 minute timed strategic battles.',
            rules: '1. Individual Swiss format (6 rounds).\n2. Touch-move and clock rules strictly enforced.\n3. Tie-breaks decided by Buchholz score.',
            participation_type: 'Individual',
            max_team_members: 1,
            registration_fee: 100,
            prize_first: '₹5,000 + Grandmaster Board',
            prize_second: '₹2,500 + Medal',
            prize_third: '₹1,200 + Certificate',
            event_date: '2026-12-18',
            start_time: '10:00',
            end_time: '13:00',
            venue: 'Wisdom Hall',
            coordinator_id: gameCoordId,
            total_slots: 64,
            image_url: '/images/events/chess.jpg',
            status: 'Completed',
            is_featured: 0,
        },
        {
            title: 'Mobile Gaming',
            slug: 'mobile-gaming',
            category: 'Gaming',
            description: 'All-round mobile arcade gauntlet featuring Clash Royale, Brawl Stars, and Asphalt 9 time trials!',
            rules: '1. Individual multi-title bracket.\n2. Top 8 scorers qualify for Grand Finale.\n3. Stable campus tournament Wi-Fi provided.',
            participation_type: 'Individual',
            max_team_members: 1,
            registration_fee: 120,
            prize_first: '₹5,000 + Gaming Earbuds',
            prize_second: '₹2,500 + Trophy',
            prize_third: '₹1,000 + Certificate',
            event_date: '2026-12-20',
            start_time: '10:30',
            end_time: '14:00',
            venue: 'Esports Arena Block C',
            coordinator_id: gameCoordId,
            total_slots: 60,
            image_url: '/images/events/mobilegaming.jpg',
            status: 'Upcoming',
            is_featured: 0,
        },
    ];

    const eventIdsBySlug = {};
    for (const ev of eventsData) {
        const res = runQuery(
            `INSERT INTO events (
        title, slug, category, description, rules, participation_type, max_team_members,
        registration_fee, prize_first, prize_second, prize_third, event_date, start_time, end_time,
        venue, coordinator_id, total_slots, image_url, status, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                ev.title,
                ev.slug,
                ev.category,
                ev.description,
                ev.rules,
                ev.participation_type,
                ev.max_team_members,
                ev.registration_fee,
                ev.prize_first,
                ev.prize_second,
                ev.prize_third,
                ev.event_date,
                ev.start_time,
                ev.end_time,
                ev.venue,
                ev.coordinator_id,
                ev.total_slots,
                ev.image_url,
                ev.status,
                ev.is_featured,
            ]
        );
        eventIdsBySlug[ev.slug] = Number(res.lastInsertRowid);
    }

    // 4. Schedules (3 Days: Morning, Afternoon, Evening + Inauguration, Guest Appearances, Special Performances, Prize Distribution, Closing Ceremony)
    const schedulesData = [
        // DAY 1 - 2026-12-18
        ['Day 1', '2026-12-18', 'Morning', 'Grand Inauguration Ceremony & Lamp Lighting', null, '09:00', '10:00', '1 hr', 'Kingston Main Open-Air Stage', 'Dr. Kavitha Raman', 'Ceremony', 'Upcoming', 'Opening parade, Principal welcome, and FESTOBER mascot reveal.'],
        ['Day 1', '2026-12-18', 'Morning', 'Hackathon Kickoff (10-Hour Build)', eventIdsBySlug['hackathon'], '09:30', '19:30', '10 hrs', 'Innovation & Incubation Hub', 'Priya Nair', 'Competition', 'Upcoming', 'Problem statements released and coding begins.'],
        ['Day 1', '2026-12-18', 'Morning', 'Chess Rapid Championship', eventIdsBySlug['chess'], '10:00', '13:00', '3 hrs', 'Wisdom Hall', 'Rahul Verma', 'Competition', 'Completed', '6-round rapid Swiss tournament.'],
        ['Day 1', '2026-12-18', 'Morning', 'Coding Competition', eventIdsBySlug['coding-competition'], '10:30', '12:30', '2 hrs', 'Turing Computer Lab 1', 'Priya Nair', 'Competition', 'Upcoming', 'Two-round competitive programming sprint.'],
        ['Day 1', '2026-12-18', 'Morning', 'Poster Designing & Photography Walk', eventIdsBySlug['poster-designing'], '11:00', '13:00', '2 hrs', 'Fine Arts Studio', 'Sneha Kapoor', 'Competition', 'Completed', 'Creative art & campus photography briefing.'],
        ['Day 1', '2026-12-18', 'Afternoon', 'BGMI Custom Room Qualifiers', eventIdsBySlug['bgmi'], '13:00', '17:30', '4.5 hrs', 'Esports Arena Block C', 'Rahul Verma', 'Competition', 'Upcoming', 'Squad drops across Erangel & Miramar.'],
        ['Day 1', '2026-12-18', 'Afternoon', 'Singing Competition Live Auditions', eventIdsBySlug['singing-competition'], '13:30', '15:45', '2.2 hrs', 'Symphony Auditorium', 'Arjun Menon', 'Competition', 'Ongoing', 'Live vocal performances across genres.'],
        ['Day 1', '2026-12-18', 'Afternoon', 'Debugging Competition', eventIdsBySlug['debugging-competition'], '14:00', '15:30', '1.5 hrs', 'Turing Computer Lab 2', 'Priya Nair', 'Competition', 'Completed', 'Rapid codebase bug fixing battle.'],
        ['Day 1', '2026-12-18', 'Evening', 'Solo Dance Spotlight', eventIdsBySlug['solo-dance'], '16:00', '18:00', '2 hrs', 'Kingston Main Open-Air Stage', 'Arjun Menon', 'Competition', 'Upcoming', 'Solo performers light up the main stage.'],
        ['Day 1', '2026-12-18', 'Evening', 'Celebrity Guest Talk & Indie Band Night', null, '18:30', '21:00', '2.5 hrs', 'Kingston Main Open-Air Stage', 'Arjun Menon', 'Special Performance', 'Upcoming', 'Special guest appearance by playback singer Karthik & live fusion concert.'],

        // DAY 2 - 2026-12-19
        ['Day 2', '2026-12-19', 'Morning', 'Paper Presentation Symposium', eventIdsBySlug['paper-presentation'], '10:00', '12:30', '2.5 hrs', 'Ramanujan Seminar Hall', 'Priya Nair', 'Competition', 'Upcoming', 'Research presentations before academic jury.'],
        ['Day 2', '2026-12-19', 'Morning', 'Free Fire Squad Showdown', eventIdsBySlug['free-fire'], '10:00', '14:00', '4 hrs', 'Esports Arena Block C', 'Rahul Verma', 'Competition', 'Upcoming', 'Clash Squad & Bermuda battle rounds.'],
        ['Day 2', '2026-12-19', 'Morning', 'Campus Treasure Hunt', eventIdsBySlug['treasure-hunt'], '10:30', '13:00', '2.5 hrs', 'Central Heritage Lawn', 'Sneha Kapoor', 'Competition', 'Upcoming', '7-checkpoint campus clue chase.'],
        ['Day 2', '2026-12-19', 'Morning', 'Drama Stage Plays', eventIdsBySlug['drama'], '11:00', '13:30', '2.5 hrs', 'Symphony Auditorium', 'Arjun Menon', 'Competition', 'Upcoming', 'Original theatrical productions.'],
        ['Day 2', '2026-12-19', 'Afternoon', 'Engineering Project Expo', eventIdsBySlug['project-expo'], '13:30', '16:30', '3 hrs', 'Engineering Atrium', 'Priya Nair', 'Competition', 'Upcoming', 'Working IoT, AI & Robotics prototypes.'],
        ['Day 2', '2026-12-19', 'Afternoon', 'Mime Performances', eventIdsBySlug['mime'], '14:00', '16:00', '2 hrs', 'Symphony Auditorium', 'Arjun Menon', 'Competition', 'Upcoming', 'Silent expressive visual theatre.'],
        ['Day 2', '2026-12-19', 'Afternoon', 'General Quiz & FIFA Console Knockout', eventIdsBySlug['quiz-competition'], '14:30', '16:30', '2 hrs', 'Tagore Lecture Theatre', 'Sneha Kapoor', 'Competition', 'Upcoming', 'Buzzer rounds & trivia showdown.'],
        ['Day 2', '2026-12-19', 'Evening', 'Group Dance Championship', eventIdsBySlug['group-dance'], '17:30', '20:00', '2.5 hrs', 'Kingston Main Open-Air Stage', 'Arjun Menon', 'Special Performance', 'Upcoming', 'Mega crew dance battle with LED stage visuals.'],
        ['Day 2', '2026-12-19', 'Evening', 'DJ Sunburn Campus Afterparty', null, '20:15', '22:00', '1.75 hrs', 'Kingston Main Open-Air Stage', 'Arjun Menon', 'Special Performance', 'Upcoming', 'Laser light show and live EDM set.'],

        // DAY 3 - 2026-12-20
        ['Day 3', '2026-12-20', 'Morning', 'Technical Quiz Finale', eventIdsBySlug['technical-quiz'], '10:00', '12:00', '2 hrs', 'Ramanujan Seminar Hall', 'Priya Nair', 'Competition', 'Upcoming', 'Final buzzer rounds for tech supremacy.'],
        ['Day 3', '2026-12-20', 'Morning', 'Short Film Festival Screening', eventIdsBySlug['short-film'], '10:30', '13:00', '2.5 hrs', 'Media Screening Room', 'Sneha Kapoor', 'Competition', 'Upcoming', 'Jury screening of student short films.'],
        ['Day 3', '2026-12-20', 'Morning', 'Mobile Gaming Arcade Finals', eventIdsBySlug['mobile-gaming'], '10:30', '14:00', '3.5 hrs', 'Esports Arena Block C', 'Rahul Verma', 'Competition', 'Upcoming', 'Clash Royale & Asphalt 9 finals.'],
        ['Day 3', '2026-12-20', 'Morning', 'Carnival Fun Games Extravaganza', eventIdsBySlug['fun-games'], '11:00', '15:30', '4.5 hrs', 'Carnival Fun Zone Lawn', 'Sneha Kapoor', 'Competition', 'Upcoming', 'Minute-to-win-it & carnival booths.'],
        ['Day 3', '2026-12-20', 'Afternoon', 'Instrumental Music Live Showcase', eventIdsBySlug['instrumental-music'], '13:00', '15:00', '2 hrs', 'Symphony Auditorium', 'Arjun Menon', 'Competition', 'Upcoming', 'Acoustic, classical & electric jam session.'],
        ['Day 3', '2026-12-20', 'Evening', 'Neon Heritage Fashion Show', eventIdsBySlug['fashion-show'], '17:00', '19:00', '2 hrs', 'Kingston Main Open-Air Stage', 'Arjun Menon', 'Special Performance', 'Upcoming', 'Runway finale & celebrity designer judging.'],
        ['Day 3', '2026-12-20', 'Evening', 'Grand Prize Distribution & Closing Ceremony', null, '19:15', '21:15', '2 hrs', 'Kingston Main Open-Air Stage', 'Dr. Kavitha Raman', 'Ceremony', 'Upcoming', 'Overall Championship Trophy, winner awards, fireworks & farewell concert.'],
    ];

    for (const s of schedulesData) {
        runQuery(
            `INSERT INTO schedules (day_label, event_date, session_slot, title, event_id, start_time, end_time, duration_label, venue, coordinator_name, session_type, status, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            s
        );
    }

    // 5. Food Stalls (5)
    const stallsData = [
        ['Dakshin Spice Pavilion', 'South Indian Foods', 'Zone A - Heritage Courtyard', '08:00 AM – 09:30 PM', 'Chef Murugan', '+91 98410 22331', 'Authentic steaming idlis, crispy ghee masala dosas, fluffy pooris, and banana-leaf meals.', '/images/stalls/stall-south.jpg'],
        ['Turbo Bite Express', 'Fast Foods', 'Zone B - Main Stage Plaza', '10:00 AM – 10:30 PM', 'Vikram Sethi', '+91 98410 22332', 'Wood-fired pizzas, double cheese burgers, grilled sandwiches, and Lebanese shawarma wraps.', '/images/stalls/stall-fast.jpg'],
        ['Crunch & Munch Corner', 'Snacks', 'Zone C - Fun Zone Promenade', '09:30 AM – 10:00 PM', 'Anita Deshmukh', '+91 98410 22333', 'Crispy samosas, bakery puffs, caramel popcorn, and spiced masala fries.', '/images/stalls/stall-snacks.jpg'],
        ['Chill Splash Juice Bar', 'Beverages', 'Zone D - Sports & Esports Hub', '09:00 AM – 10:00 PM', 'Faizal Khan', '+91 98410 22334', 'Cold-pressed fruit juices, thick Oreo & mango milkshakes, iced cold coffee, and mojitos.', '/images/stalls/stall-beverages.jpg'],
        ['Royal Kingston Feast', 'Special Foods', 'Zone E - VIP & Grand Food Pavilion', '11:30 AM – 10:30 PM', 'Chef Rameshwar', '+91 98410 22335', 'Signature chicken dum biryani, smoky live BBQ skewers, hot gulab jamun, sundaes, and truffle cakes.', '/images/stalls/stall-special.jpg'],
    ];

    const stallIds = [];
    for (const st of stallsData) {
        const res = runQuery(
            'INSERT INTO food_stalls (name, category_focus, location_zone, timings, owner_name, contact_phone, description, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            st
        );
        stallIds.push(Number(res.lastInsertRowid));
    }

    // 6. Food Items (All 25 required items across 5 categories)
    const foodItemsData = [
        // South Indian Foods (stall 0)
        [stallIds[0], 'South Indian Foods', 'Idli (3 pcs)', 'Steamed fluffy rice cakes served hot with lentil sambar and duo of coconut-tomato chutneys.', 45, 'Veg', '/images/food/idli.jpg', 'Available', 0, 1, 0],
        [stallIds[0], 'South Indian Foods', 'Dosa (Ghee Masala)', 'Golden crispy crepe stuffed with spiced potato masala, served with sambar & chutneys.', 75, 'Veg', '/images/food/dosa.jpg', 'Available', 1, 1, 0],
        [stallIds[0], 'South Indian Foods', 'Poori Masala', 'Three puffed golden wheat pooris paired with creamy potato-onion bhaji.', 65, 'Veg', '/images/food/poori.jpg', 'Available', 0, 0, 0],
        [stallIds[0], 'South Indian Foods', 'Parotta & Salna', 'Flaky layered Malabar parottas served with rich spicy vegetable or chicken kurma.', 85, 'Veg', '/images/food/parotta.jpg', 'Available', 0, 1, 0],
        [stallIds[0], 'South Indian Foods', 'Biryani (South Veg Dum)', 'Fragrant seeraga samba spiced vegetable biryani with cooling onion raita.', 120, 'Veg', '/images/food/biryani.jpg', 'Available', 1, 0, 1],

        // Fast Foods (stall 1)
        [stallIds[1], 'Fast Foods', 'Burger (Double Cheese)', 'Char-grilled patty layered with cheddar melt, lettuce, pickles, and signature fest sauce.', 130, 'Non-Veg', '/images/food/burger.jpg', 'Available', 0, 1, 0],
        [stallIds[1], 'Fast Foods', 'Pizza (Margherita / Pepperoni)', 'Stone-baked 9-inch crust topped with mozzarella, basil, and tangy San Marzano sauce.', 190, 'Veg', '/images/food/pizza.jpg', 'Available', 1, 1, 1],
        [stallIds[1], 'Fast Foods', 'Sandwich (Grilled Cheese)', 'Toasted artisan bread stuffed with sweet corn, capsicum, herbs, and melted cheese.', 85, 'Veg', '/images/food/sandwich.jpg', 'Available', 0, 0, 0],
        [stallIds[1], 'Fast Foods', 'French Fries (Classic Salted)', 'Crispy golden potato fries tossed in sea salt with tangy tomato dip.', 70, 'Veg', '/images/food/fries.jpg', 'Available', 0, 1, 0],
        [stallIds[1], 'Fast Foods', 'Shawarma (Chicken Roll)', 'Juicy rotisserie chicken wrapped in warm kuboos with garlic toum and pickled veggies.', 140, 'Non-Veg', '/images/food/shawarma.jpg', 'Available', 1, 1, 0],

        // Snacks (stall 2)
        [stallIds[2], 'Snacks', 'Samosa (2 pcs)', 'Crisp Punjabi pastry triangles packed with spiced potatoes & green peas, mint chutney.', 40, 'Veg', '/images/food/samosa.jpg', 'Available', 0, 1, 0],
        [stallIds[2], 'Snacks', 'Puffs (Veg / Egg)', 'Flaky golden oven-baked puff pastry with savory spiced masala filling.', 35, 'Veg', '/images/food/puffs.jpg', 'Available', 0, 0, 0],
        [stallIds[2], 'Snacks', 'French Fries (Peri-Peri)', 'Zesty peri-peri dusted crispy fries topped with creamy jalapeño cheese drizzle.', 95, 'Veg', '/images/food/masalafries.jpg', 'Available', 1, 0, 1],
        [stallIds[2], 'Snacks', 'Popcorn (Caramel & Butter)', 'Freshly popped cinema-style theatre tub in salted butter or sweet caramel.', 60, 'Veg', '/images/food/popcorn.jpg', 'Available', 0, 0, 0],
        [stallIds[2], 'Snacks', 'Sandwich (Triple Club)', 'Three-tier toasted club sandwich with coleslaw, cucumber, cheese, and chips.', 110, 'Veg', '/images/food/clubsandwich.jpg', 'Available', 0, 0, 1],

        // Beverages (stall 3)
        [stallIds[3], 'Beverages', 'Fresh Juice (Mango / Orange)', '100% pure cold-pressed seasonal fruit juice with zero added preservatives.', 65, 'Veg', '/images/food/freshjuice.jpg', 'Available', 0, 1, 0],
        [stallIds[3], 'Beverages', 'Milkshakes (Belgian Choco)', 'Thick blended ice-cream milkshake topped with whipped cream and choco chips.', 95, 'Veg', '/images/food/milkshake.jpg', 'Available', 1, 1, 0],
        [stallIds[3], 'Beverages', 'Cold Coffee (Cafe Frappe)', 'Chilled espresso blended with creamy milk, vanilla ice cream, and cocoa drizzle.', 90, 'Veg', '/images/food/coldcoffee.jpg', 'Available', 1, 1, 0],
        [stallIds[3], 'Beverages', 'Lemon Juice (Mint Cooler)', 'Refreshing freshly squeezed lime cooler with crushed mint and sparkling fizz.', 40, 'Veg', '/images/food/lemonjuice.jpg', 'Available', 0, 0, 0],
        [stallIds[3], 'Beverages', 'Soft Drinks (Chilled)', 'Assorted chilled aerated sodas served over crystal ice with lemon wedge.', 45, 'Veg', '/images/food/softdrinks.jpg', 'Available', 0, 0, 0],

        // Special Foods (stall 4)
        [stallIds[4], 'Special Foods', 'Special Chicken Biryani', 'Royal Hyderabadi dum chicken biryani slow-cooked with saffron, served with salan & raita.', 190, 'Non-Veg', '/images/food/specialbiryani.jpg', 'Available', 1, 1, 1],
        [stallIds[4], 'Special Foods', 'BBQ (Smoky Chicken Skewers)', 'Charcoal-grilled smoky peri-peri & tandoori chicken skewers with mint dip.', 210, 'Non-Veg', '/images/food/bbq.jpg', 'Available', 1, 1, 0],
        [stallIds[4], 'Special Foods', 'Special Desserts (Gulab Jamun)', 'Warm cardamom-scented khoya dumplings soaked in saffron rose syrup.', 75, 'Veg', '/images/food/desserts.jpg', 'Available', 0, 0, 0],
        [stallIds[4], 'Special Foods', 'Ice Cream (Triple Sundae)', 'Three gourmet scoops with hot chocolate fudge, roasted nuts, and wafer curl.', 110, 'Veg', '/images/food/icecream.jpg', 'Available', 0, 1, 0],
        [stallIds[4], 'Special Foods', 'Cakes (Belgian Truffle Slice)', 'Rich dark-chocolate layered ganache pastry slice freshly baked for FESTOBER.', 95, 'Veg', '/images/food/cakes.jpg', 'Available', 1, 0, 0],
    ];

    for (const fi of foodItemsData) {
        runQuery(
            `INSERT INTO food_items (stall_id, category, name, description, price, diet_type, image_url, availability_status, is_todays_special, is_best_seller, is_combo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            fi
        );
    }

    // 7. Role-Based Food Arrangements (Transparent Paid vs Complimentary policy)
    const arrangements = [
        ['Participants', 'Pay-As-You-Eat + Combo Discounts', 0, 'Paid (15% Festival Pass Discount on Combos)', 'Zones A – E (Main Food Court)', '08:00 AM – 10:30 PM', 'Registered participants enjoy a 15% discount on Food Combos by showing their FEST26 Registration ID. Refreshment water stations are free; meals are paid.'],
        ['Audience', 'All Public Food Court Stalls', 0, 'Paid (Standard Menu Pricing)', 'Zones A – E (Main Food Court)', '08:00 AM – 10:30 PM', 'Audience members and visitors can pre-order online or pay directly at any of the 5 Food Zone stalls via UPI/Cash.'],
        ['Coordinators', 'Assigned Meal Tokens (Lunch & Evening Tea)', 1, 'Complimentary Meal Box (Lunch + Snacks)', 'Admin & Coordinator Lounge (Block A-104)', '12:30 PM – 02:30 PM', 'Verified event coordinators receive 1 complimentary lunch meal box and evening refreshment per festival day against their Coordinator Badge.'],
        ['Volunteers', 'Duty Shift Meal & Hydration Kits', 1, 'Complimentary (Duty Shift Meals Only)', 'Student Volunteer Desk (Quad East)', '12:00 PM – 02:00 PM & 06:00 PM', 'Active festival volunteers on 6+ hour shifts receive complimentary lunch coupons and water bottles. Additional stall snacks are paid.'],
        ['Special Guests & Judges', 'VIP Hospitality Dining', 1, 'Complimentary VIP Hospitality', 'Kingston VIP Banquet Lounge', 'All Day Hospitality', 'Chief guests, celebrity performers, and external competition judges receive full complimentary gourmet hospitality & catering.'],
    ];
    for (const arr of arrangements) {
        runQuery(
            `INSERT INTO food_arrangements (role_group, meal_type, is_complimentary, pricing_note, serving_venue, timings, details)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
            arr
        );
    }

    // 8. Sample Registrations & Payments
    const reg1 = runQuery(
        `INSERT INTO registrations (registration_code, user_id, event_id, full_name, email, mobile, college_name, department, year_of_study, participant_type, participation_mode, team_name, team_members_json, fee_amount, payment_status, check_in_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ['FEST26-AARAV1', part1Id, eventIdsBySlug['hackathon'], 'Aarav Sharma', 'aarav@student.kingston.edu', '+91 98401 55667', 'Kingston College', 'Computer Science', '3rd Year', 'College Student', 'Group', 'ByteBusters', JSON.stringify(['Rohan Das', 'Ananya Rao']), 400, 'Paid', 'Not Checked In']
    );
    runQuery(
        `INSERT INTO payments (registration_id, user_id, gateway_order_id, transaction_id, payment_method, amount, status, verified_signature, paid_at)
     VALUES (?, ?, ?, ?, ?, ?, 'Successful', ?, datetime('now', '-2 days'))`,
        [reg1.lastInsertRowid, part1Id, 'order_FEST_SEED01', 'pay_FEST_998122AA', 'UPI (GPay)', 400, 'verified_hmac_seed_01']
    );

    const reg2 = runQuery(
        `INSERT INTO registrations (registration_code, user_id, event_id, full_name, email, mobile, college_name, department, year_of_study, participant_type, participation_mode, team_name, team_members_json, fee_amount, payment_status, check_in_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ['FEST26-AARAV2', part1Id, eventIdsBySlug['debugging-competition'], 'Aarav Sharma', 'aarav@student.kingston.edu', '+91 98401 55667', 'Kingston College', 'Computer Science', '3rd Year', 'College Student', 'Individual', null, '[]', 100, 'Paid', 'Checked In']
    );
    runQuery(
        `INSERT INTO payments (registration_id, user_id, gateway_order_id, transaction_id, payment_method, amount, status, verified_signature, paid_at)
     VALUES (?, ?, ?, ?, ?, ?, 'Successful', ?, datetime('now', '-3 days'))`,
        [reg2.lastInsertRowid, part1Id, 'order_FEST_SEED02', 'pay_FEST_998123BB', 'Card', 100, 'verified_hmac_seed_02']
    );

    const reg3 = runQuery(
        `INSERT INTO registrations (registration_code, user_id, event_id, full_name, email, mobile, college_name, department, year_of_study, participant_type, participation_mode, team_name, team_members_json, fee_amount, payment_status, check_in_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ['FEST26-DIYA01', part2Id, eventIdsBySlug['solo-dance'], 'Diya Krishnan', 'diya@student.veltech.edu', '+91 98402 77889', 'VelTech Institute', 'Electronics & Comm', '2nd Year', 'External College', 'Individual', null, '[]', 200, 'Paid', 'Not Checked In']
    );
    runQuery(
        `INSERT INTO payments (registration_id, user_id, gateway_order_id, transaction_id, payment_method, amount, status, verified_signature, paid_at)
     VALUES (?, ?, ?, ?, ?, ?, 'Successful', ?, datetime('now', '-1 days'))`,
        [reg3.lastInsertRowid, part2Id, 'order_FEST_SEED03', 'pay_FEST_998124CC', 'UPI', 200, 'verified_hmac_seed_03']
    );

    // Sample pending registration for Aarav to showcase payment button
    runQuery(
        `INSERT INTO registrations (registration_code, user_id, event_id, full_name, email, mobile, college_name, department, year_of_study, participant_type, participation_mode, team_name, team_members_json, fee_amount, payment_status, check_in_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ['FEST26-AARAV3', part1Id, eventIdsBySlug['bgmi'], 'Aarav Sharma', 'aarav@student.kingston.edu', '+91 98401 55667', 'Kingston College', 'Computer Science', '3rd Year', 'College Student', 'Group', 'Kingston Phantoms', JSON.stringify(['Vikram K', 'Nikhil P', 'Sam J']), 400, 'Pending', 'Not Checked In']
    );

    // Audience favorite
    runQuery('INSERT INTO favorites (user_id, event_id, reminder_enabled, reminder_minutes) VALUES (?, ?, 1, 30)', [aud1Id, eventIdsBySlug['group-dance']]);
    runQuery('INSERT INTO favorites (user_id, event_id, reminder_enabled, reminder_minutes) VALUES (?, ?, 1, 15)', [aud1Id, eventIdsBySlug['fashion-show']]);

    // 9. Announcements
    const announcementsData = [
        ['Registrations Open for FESTOBER 2026!', 'Online registrations for all 24 Technical, Cultural, Non-Technical, and Gaming events are now live. Early-bird slots close Dec 16!', 'Registration', 'Urgent', null, adminId, 1],
        ['Celebrity Guest Artist Reveal: Karthik Live!', 'National award-winning vocalist Karthik will headline Day 1 Evening Concert at Kingston Main Open-Air Stage at 6:30 PM.', 'Special Guest', 'Urgent', null, adminId, 1],
        ['Food Court Special Combo Alert!', 'Grab Special Chicken Biryani + Cold Coffee or Pizza + Peri-Peri Fries combos with 15% student fest pass savings at Zones B & E.', 'Food Update', 'Normal', null, adminId, 1],
        ['Debugging & Chess Prelims Results Published', 'Congratulations to the winners of Debugging Competition and Chess Rapid Championship! Certificates are now available in Participant Dashboards.', 'Results', 'Normal', eventIdsBySlug['debugging-competition'], adminId, 1],
        ['Hackathon Check-In Guidelines', 'All Hackathon teams must report at Innovation & Incubation Hub by 08:45 AM on Dec 18 with valid college ID cards.', 'Schedule Change', 'Normal', eventIdsBySlug['hackathon'], techCoordId, 1],
    ];
    for (const a of announcementsData) {
        runQuery(
            'INSERT INTO announcements (title, message, category, priority, event_id, created_by, is_ticker) VALUES (?, ?, ?, ?, ?, ?, ?)',
            a
        );
    }

    // 10. Results & Certificates (for Completed events)
    runQuery(
        `INSERT INTO results (event_id, first_prize_winner, first_team_name, first_college, second_prize_winner, second_team_name, second_college, third_prize_winner, third_team_name, third_college, submitted_by, is_published, published_at)
     VALUES (?, 'Aarav Sharma', '', 'Kingston College', 'Meghna Iyer', '', 'SRM University', 'Karan Patel', '', 'Loyola College', ?, 1, datetime('now'))`,
        [eventIdsBySlug['debugging-competition'], techCoordId]
    );
    runQuery(
        `INSERT INTO results (event_id, first_prize_winner, first_team_name, first_college, second_prize_winner, second_team_name, second_college, third_prize_winner, third_team_name, third_college, submitted_by, is_published, published_at)
     VALUES (?, 'Siddharth Rao', '', 'NIT Trichy', 'Anjali Menon', '', 'Kingston College', 'Varun Gupta', '', 'PSG Tech', ?, 1, datetime('now'))`,
        [eventIdsBySlug['chess'], gameCoordId]
    );
    runQuery(
        `INSERT INTO results (event_id, first_prize_winner, first_team_name, first_college, second_prize_winner, second_team_name, second_college, third_prize_winner, third_team_name, third_college, submitted_by, is_published, published_at)
     VALUES (?, 'Neha Verma', '', 'Stella Maris College', 'Rithik Bose', '', 'Kingston College', 'Tanvi S', '', 'MOP Vaishnav', ?, 1, datetime('now'))`,
        [eventIdsBySlug['poster-designing'], nonTechCoordId]
    );

    // Sample certificate for Aarav Sharma (Debugging Competition - 1st Prize)
    runQuery(
        `INSERT INTO certificates (certificate_code, user_id, event_id, registration_id, recipient_name, achievement, issued_by)
     VALUES ('CERT-KC-DBG001', ?, ?, ?, 'Aarav Sharma', 'First Prize Winner - Debugging Competition', ?)`,
        [part1Id, eventIdsBySlug['debugging-competition'], reg2.lastInsertRowid, adminId]
    );

    // 11. Sponsors
    const sponsorsData = [
        ['NexaCloud Systems', 'Title Sponsor', 'Powering Next-Gen Campus Innovation', '/images/events/coding.jpg', 'https://example.com/nexacloud', 1],
        ['VoltBeat Audio', 'Platinum Partner', 'Official Sound & Stage Gear Partner', '/images/events/instrumental.jpg', 'https://example.com/voltbeat', 2],
        ['HyperPlay Esports', 'Gaming Arena Sponsor', 'Official Esports & Hardware Partner', '/images/events/mobilegaming.jpg', 'https://example.com/hyperplay', 3],
        ['SpiceRoute Kitchens', 'Food Court Partner', 'Bringing Authentic Campus Flavours', '/images/stalls/stall-south.jpg', 'https://example.com/spiceroute', 4],
        ['PixelForge Studio', 'Creative Media Partner', 'Photography, Film & Design Awards', '/images/events/photography.jpg', 'https://example.com/pixelforge', 5],
        ['EduSpark Labs', 'Technical Track Partner', 'Hackathon & Project Expo Mentorship', '/images/events/hackathon.jpg', 'https://example.com/eduspark', 6],
    ];
    for (const sp of sponsorsData) {
        runQuery('INSERT INTO sponsors (name, tier, tagline, logo_url, website_url, display_order) VALUES (?, ?, ?, ?, ?, ?)', sp);
    }

    // 12. Gallery Items
    const galleryData = [
        ['Neon Rhythms Crew Finale', 'Dance', 'Group dance champions lighting up the Kingston Open-Air Stage.', '/images/gallery/gal-dance.jpg', 'FESTOBER 2025'],
        ['Electric Rock & Vocal Night', 'Singing', 'Packed auditorium cheering during the Battle of Bands & Vocals.', '/images/gallery/gal-singing.jpg', 'FESTOBER 2025'],
        ['Cyber Couture Runway', 'Fashion Show', 'Models owning the spotlight at Kingston Fashion Walk.', '/images/gallery/gal-fashion.jpg', 'FESTOBER 2025'],
        ['Esports LAN Championship', 'Gaming', 'Intense final circle action inside the FESTOBER Gaming Arena.', '/images/gallery/gal-gaming.png', 'FESTOBER 2025'],
        ['Midnight Street Food Carnival', 'Food Stalls', 'Students enjoying hot dosas, shawarmas, and chilled shakes.', '/images/gallery/gal-food.jpg', 'FESTOBER 2025'],
        ['10,000+ Crowd Under Laser Skies', 'Audience Celebrations', 'Unforgettable energy during the Closing Night DJ Concert.', '/images/gallery/gal-crowd.png', 'FESTOBER 2025'],
        ['Champions Podium Moment', 'Memories', 'Kingston College lifting the Overall Cultural Rolling Trophy.', '/images/gallery/gal-prize.jpg', 'FESTOBER 2025'],
        ['Campus Quad Festivities', 'Memories', 'Colourful carnival decorations across Kingston College Quad.', '/images/gallery/gal-campus.jpg', 'FESTOBER 2025'],
    ];
    for (const g of galleryData) {
        runQuery('INSERT INTO gallery_items (title, category, caption, image_url, year) VALUES (?, ?, ?, ?, ?)', g);
    }

    console.log('FESTOBER database seeded successfully!');
}

module.exports = { seedDatabase };
