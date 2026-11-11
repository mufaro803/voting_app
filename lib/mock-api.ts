'use client';

/**
 * Frontend Mock API
 * -----------------------------------------------------------------------------
 * Hardcoded seed data + a global `window.fetch` interceptor so the entire app
 * runs without any backend. Every request whose URL contains `/somaapp/` is
 * answered locally from the seed store below. Mutable actions (voting, comments,
 * creating/deleting posts, registering parties/candidates) are persisted to
 * `localStorage` so the demo feels interactive across reloads.
 *
 * To go back to a real backend, simply stop calling `installMockApi()` in
 * `app/providers.tsx`.
 */

const STORAGE_KEY = 'box_mock_state_v1';

// Re-exported base type shapes (kept loose on purpose).
type AnyRecord = Record<string, any>;

/* -------------------------------------------------------------------------- */
/*                                 SEED DATA                                  */
/* -------------------------------------------------------------------------- */

const SEED_USERS: AnyRecord[] = [
    {
        id: 1, username: 'student_user', email: 'student@connectweb.ac.za', full_name: 'Sipho Dlamini',
        candidate: true, votes: 342, profile_picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
        bio: 'Student Representative Council advocate & CS major at Fort Hare.', privacy_settings: 'public',
    },
    {
        id: 2, username: 'daso_ufh', email: 'daso@connectweb.ac.za', full_name: 'DASO Fort Hare',
        candidate: false, votes: 512, profile_picture: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=150&h=150&fit=crop&crop=face',
        bio: 'Democratic Alliance Student Organisation - Empowering student leadership.', privacy_settings: 'public',
    },
    {
        id: 3, username: 'councillor_nomvula', email: 'councillor@connectweb.ac.za', full_name: 'Nomvula Cele',
        candidate: true, votes: 289, profile_picture: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face',
        bio: 'Candidate for Law & Humanities Faculty Councillor.', privacy_settings: 'public',
    },
    {
        id: 4, username: 'soma_editor', email: 'writer@connectweb.ac.za', full_name: 'Amahle Bana',
        candidate: false, votes: 176, profile_picture: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&crop=face',
        bio: 'Editor-in-Chief at The Campus Chronicle.', privacy_settings: 'public',
    },
    {
        id: 5, username: 'admin_user', email: 'admin@connectweb.ac.za', full_name: 'System Administrator',
        candidate: false, votes: 0, profile_picture: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
        bio: 'SOMA Platform Administrator.', privacy_settings: 'public',
    },
    {
        id: 6, username: 'thabo_mkhize', email: 'thabo@connectweb.ac.za', full_name: 'Thabo Mkhize',
        candidate: true, votes: 401, profile_picture: 'https://images.unsplash.com/photo-1506794778bbe51f4a3880d01879a69c?w=150&h=150&fit=crop&crop=face',
        bio: 'Commerce student running for SRC Treasurer.', privacy_settings: 'public',
    },
    {
        id: 7, username: 'lintle_wekwatiwe', email: 'lintle@connectweb.ac.za', full_name: 'Lintle Wekwatiwe',
        candidate: true, votes: 233, profile_picture: 'https://images.unsplash.com/photo-1488426862420-4bdb8d9e2b3a?w=150&h=150&fit=crop&crop=face',
        bio: 'Education finalist passionate about rural campus access.', privacy_settings: 'public',
    },
];

const SEED_PARTIES: AnyRecord[] = [
    {
        id: 1, party_name: 'Democratic Alliance Student Organisation', party_leader: 'DASO Fort Hare',
        manifesto: 'Transparent leadership, employability programmes and a campus that works for every student.',
        structure: 'Alice SRC', votes: 1284, supporters_count: 1284,
        logo: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=200&h=200&fit=crop',
        website: 'https://daso.org.za', facebook: '', twitter: '', instagram: 'daso_ufh', linkedin: '', youtube: '', tiktok: '', x: '', threads: '',
    },
    {
        id: 2, party_name: 'ANC Students Forum', party_leader: 'Sipho Dlamini',
        manifesto: 'Free quality education, better residences and student-led economic transformation.',
        structure: 'Alice SRC', votes: 1132, supporters_count: 1132,
        logo: 'https://images.unsplash.com/photo-1529107386315-e1a2ac4a2de3?w=200&h=200&fit=crop',
        website: '', facebook: '', twitter: '', instagram: '', linkedin: '', youtube: '', tiktok: '', x: '', threads: '',
    },
    {
        id: 3, party_name: 'EFF Student Command', party_leader: 'Siya Kamva',
        manifesto: 'Decolonised curricula, abolished fees and land restitution for the student community.',
        structure: 'East London SRC', votes: 987, supporters_count: 987,
        logo: 'https://images.unsplash.com/photo-1516383743873-9c6174de8453?w=200&h=200&fit=crop',
        website: '', facebook: '', twitter: '', instagram: '', linkedin: '', youtube: '', tiktok: '', x: '', threads: '',
    },
    {
        id: 4, party_name: 'SASCO', party_leader: 'Nomvula Cele',
        manifesto: 'A socialist student voice fighting for accessibility, welfare and academic freedom.',
        structure: 'Alice SRC', votes: 856, supporters_count: 856,
        logo: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=200&h=200&fit=crop',
        website: '', facebook: '', twitter: '', instagram: '', linkedin: '', youtube: '', tiktok: '', x: '', threads: '',
    },
    {
        id: 5, party_name: 'Black Consciousness Movement', party_leader: 'Lintle Wekwatiwe',
        manifesto: 'Psychological liberation, pride and self-reliance for the Black student at UFH.',
        structure: 'East London SRC', votes: 623, supporters_count: 623,
        logo: 'https://images.unsplash.com/photo-1519452635202-b76f22dc8bc4?w=200&h=200&fit=crop',
        website: '', facebook: '', twitter: '', instagram: '', linkedin: '', youtube: '', tiktok: '', x: '', threads: '',
    },
    {
        id: 6, party_name: 'Campus Reform United (CRUSH)', party_leader: 'Thabo Mkhize',
        manifesto: 'Digital-first governance, sustainable campus and accountable financial management.',
        structure: 'East London SRC', votes: 441, supporters_count: 441,
        logo: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=200&h=200&fit=crop',
        website: '', facebook: '', twitter: '', instagram: '', linkedin: '', youtube: '', tiktok: '', x: '', threads: '',
    },
];

const SEED_CANDIDATES: AnyRecord[] = [
    {
        id: 1, candidate_name: 'Nomvula Cele', department: 'Law & Humanities', structure: 'East London SRC',
        manifesto: 'Your voice in the faculty, fairness in every decision.', votes: 289, supporters_count: 289,
        profile_picture: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=face',
        website: '', facebook: '', twitter: '', instagram: '', linkedin: '', youtube: '', tiktok: '', x: '', threads: '',
    },
    {
        id: 2, candidate_name: 'Sipho Dlamini', department: 'Computer Science', structure: 'Alice SRC',
        manifesto: 'A smart, connected campus built by students, for students.', votes: 342, supporters_count: 342,
        profile_picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=face',
        website: '', facebook: '', twitter: '', instagram: '', linkedin: '', youtube: '', tiktok: '', x: '', threads: '',
    },
    {
        id: 3, candidate_name: 'Thabo Mkhize', department: 'Commerce', structure: 'Alice SRC',
        manifesto: 'Accountable treasury and real value for every Rand of fees.', votes: 401, supporters_count: 401,
        profile_picture: 'https://images.unsplash.com/photo-1506794778bbe51f4a3880d01879a69c?w=200&h=200&fit=crop&crop=face',
        website: '', facebook: '', twitter: '', instagram: '', linkedin: '', youtube: '', tiktok: '', x: '', threads: '',
    },
    {
        id: 4, candidate_name: 'Lintle Wekwatiwe', department: 'Education', structure: 'East London SRC',
        manifesto: 'Bridging rural and campus classrooms through mentorship.', votes: 233, supporters_count: 233,
        profile_picture: 'https://images.unsplash.com/photo-1488426862420-4bdb8d9e2b3a?w=200&h=200&fit=crop&crop=face',
        website: '', facebook: '', twitter: '', instagram: '', linkedin: '', youtube: '', tiktok: '', x: '', threads: '',
    },
    {
        id: 5, candidate_name: 'Siya Kamva', department: 'Engineering', structure: 'Alice SRC',
        manifesto: 'Infrastructure that lasts and labs that inspire.', votes: 198, supporters_count: 198,
        profile_picture: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face',
        website: '', facebook: '', twitter: '', instagram: '', linkedin: '', youtube: '', tiktok: '', x: '', threads: '',
    },
    {
        id: 6, candidate_name: 'Zanele Mdlovo', department: 'Health Sciences', structure: 'East London SRC',
        manifesto: 'Student wellness first — accessible clinics and mental health support.', votes: 154, supporters_count: 154,
        profile_picture: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&crop=face',
        website: '', facebook: '', twitter: '', instagram: '', linkedin: '', youtube: '', tiktok: '', x: '', threads: '',
    },
];

const SEED_POSTS: AnyRecord[] = [
    {
        id: 1, username: 'soma_editor', profile_picture: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&crop=face',
        content: 'BREAKING: UFH SRC confirms the 2026 student elections will be fully digital this year. Expect live results on Box. 🗳️',
        images: ['https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=800&h=500&fit=crop'], videos: [], is_anonymous: false,
        created_at: '2026-09-28T09:15:00Z', updated_at: '2026-09-28T09:15:00Z', upvotes: 87, downvotes: 3,
        comments: [
            { id: 101, username: 'student_user', full_name: 'Sipho Dlamini', content: 'Finally! No more queues at the voting booths.', timestamp: '2026-09-28T10:02:00Z' },
        ],
    },
    {
        id: 2, username: 'thabo_mkhize', profile_picture: 'https://images.unsplash.com/photo-1506794778bbe51f4a3880d01879a69c?w=150&h=150&fit=crop&crop=face',
        content: 'My manifesto as SRC Treasurer: publish the budget every month, line by line. Accountability is not a slogan. #OpenBooks',
        images: ['https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=500&fit=crop'], videos: [], is_anonymous: false,
        created_at: '2026-09-27T14:40:00Z', updated_at: '2026-09-27T14:40:00Z', upvotes: 132, downvotes: 8,
        comments: [],
    },
    {
        id: 3, username: 'councillor_nomvula', profile_picture: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face',
        content: 'Law & Humanities family — if elected I will fight for extended library hours during exam season. Who is with me? ⚖️',
        images: [], videos: [], is_anonymous: false,
        created_at: '2026-09-26T18:05:00Z', updated_at: '2026-09-26T18:05:00Z', upvotes: 76, downvotes: 2,
        comments: [
            { id: 102, username: 'lintle_wekwatiwe', full_name: 'Lintle Wekwatiwe', content: '24hr library during exams is a basic need, support this!', timestamp: '2026-09-26T19:12:00Z' },
        ],
    },
    {
        id: 4, username: 'student_user', profile_picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
        content: 'Hot take: residences should be a first-year priority. Housing insecurity kills grades before the semester even starts. 🏠',
        images: ['https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&h=500&fit=crop'], videos: [], is_anonymous: false,
        created_at: '2026-09-25T11:20:00Z', updated_at: '2026-09-25T11:20:00Z', upvotes: 54, downvotes: 11,
        comments: [],
    },
    {
        id: 5, username: 'Anonymous', profile_picture: '',
        content: 'The dining hall queues at Alice are getting worse. Whoever is running catering — please do better. We deserve hot food on time.',
        images: [], videos: [], is_anonymous: true,
        created_at: '2026-09-24T08:47:00Z', updated_at: '2026-09-24T08:47:00Z', upvotes: 98, downvotes: 1,
        comments: [],
    },
    {
        id: 6, username: 'daso_ufh', profile_picture: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=150&h=150&fit=crop&crop=face',
        content: 'DASO is hosting a leadership bootcamp next week — CV clinics, public speaking and financial literacy. Registration is free. 💼',
        images: ['https://images.unsplash.com/photo-1515187029187-32f829305098?w=800&h=500&fit=crop'], videos: [], is_anonymous: false,
        created_at: '2026-09-23T15:30:00Z', updated_at: '2026-09-23T15:30:00Z', upvotes: 41, downvotes: 4,
        comments: [],
    },
    {
        id: 7, username: 'soma_editor', profile_picture: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&crop=face',
        content: 'Poll of the week: Should Box introduce anonymous confessions for campus issues? Vote in the comments 👇',
        images: [], videos: [], is_anonymous: false,
        created_at: '2026-09-22T10:00:00Z', updated_at: '2026-09-22T10:00:00Z', upvotes: 66, downvotes: 5,
        comments: [],
    },
    {
        id: 8, username: 'siya_kamva', profile_picture: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
        content: 'Engineering reps — we got water back in the labs. Small win, but it shows what organised students can achieve. 🔧',
        images: ['https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800&h=500&fit=crop'], videos: [], is_anonymous: false,
        created_at: '2026-09-21T13:12:00Z', updated_at: '2026-09-21T13:12:00Z', upvotes: 37, downvotes: 0,
        comments: [],
    },
    {
        id: 9, username: 'ufh_blues', profile_picture: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
        content: 'Varsity football: UFH Blues take on Walter Sisulu this Saturday, kickoff 15:00 at the Alice sports fields. The supporter bus leaves the student centre at 13:30 — first 40 students ride free. ⚽',
        images: ['https://images.unsplash.com/photo-1517927033932-b3d18e61fb3a?w=800&h=500&fit=crop'], videos: [], is_anonymous: false,
        created_at: '2026-09-30T08:20:00Z', updated_at: '2026-09-30T08:20:00Z', upvotes: 74, downvotes: 2,
        comments: [],
    },
    {
        id: 10, username: 'student_user', profile_picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
        content: 'Netball trials for next season are open. Coach Ndlovu is looking for shooters and defenders — bring your kit to the gym on Saturday morning. 🏐',
        images: [], videos: [], is_anonymous: false,
        created_at: '2026-09-29T16:45:00Z', updated_at: '2026-09-29T16:45:00Z', upvotes: 45, downvotes: 1,
        comments: [],
    },
];

function buildSeedImpressions() {
    const daily: { date: string; impressions: number }[] = [];
    const base = new Date();
    const pattern = [120, 180, 150, 220, 260, 210, 190, 240, 300, 280, 320, 260, 340, 380];
    for (let i = 13; i >= 0; i--) {
        const d = new Date(base);
        d.setDate(base.getDate() - i);
        daily.push({ date: d.toISOString().slice(0, 10), impressions: pattern[13 - i] });
    }
    const total = daily.reduce((s, x) => s + x.impressions, 0);
    return { daily, total, today: daily[daily.length - 1].impressions };
}

/* -------------------------------------------------------------------------- */
/*                              MUTABLE STORE                                 */
/* -------------------------------------------------------------------------- */

interface MockState {
    parties: AnyRecord[];
    candidates: AnyRecord[];
    posts: AnyRecord[];
    users: AnyRecord[];
}

function seedState(): MockState {
    return {
        parties: JSON.parse(JSON.stringify(SEED_PARTIES)),
        candidates: JSON.parse(JSON.stringify(SEED_CANDIDATES)),
        posts: JSON.parse(JSON.stringify(SEED_POSTS)),
        users: JSON.parse(JSON.stringify(SEED_USERS)),
    };
}

let _state: MockState | null = null;

function getState(): MockState {
    if (_state) return _state;
    if (typeof window !== 'undefined') {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (raw) {
                _state = JSON.parse(raw) as MockState;
                return _state;
            }
        } catch {
            /* ignore corrupt storage and fall through to seed */
        }
    }
    _state = seedState();
    saveState();
    return _state;
}

function saveState() {
    if (typeof window === 'undefined' || !_state) return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(_state));
    } catch {
        /* storage full / unavailable — keep in-memory only */
    }
}

/** Wipe any local changes and restore the pristine seed data. */
export function resetMockData() {
    _state = seedState();
    saveState();
}

/* -------------------------------------------------------------------------- */
/*                              RESPONSE HELPERS                              */
/* -------------------------------------------------------------------------- */

function json(obj: any, status = 200): Response {
    return new Response(JSON.stringify(obj), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
}

function enrichPost(post: AnyRecord): AnyRecord {
    const author = getState().users.find((u) => u.username === post.username);
    return {
        ...post,
        user: post.user ?? {
            id: author?.id ?? 0,
            username: post.username,
            profile_picture: post.profile_picture || null,
        },
        user_data: post.user_data ?? {
            username: post.username,
            email: author?.email ?? '',
            fullName: author?.full_name ?? post.username,
            profilePicture: post.profile_picture || null,
        },
        comments: post.comments ?? [],
    };
}

/** Resolve the currently logged-in demo user from localStorage session hints. */
function resolveCurrentUser(): AnyRecord | null {
    if (typeof window === 'undefined') return null;
    const state = getState();
    const email = (window.localStorage.getItem('mock_user_email') || '').toLowerCase();
    if (email) {
        const byEmail = state.users.find((u) => String(u.email).toLowerCase() === email);
        if (byEmail) return byEmail;
    }
    const jwt = window.localStorage.getItem('jwt_token') || '';
    const match = jwt.match(/mock_jwt(?:_token)?_(.+)$/);
    if (match) {
        const username = match[1];
        return state.users.find((u) => u.username === username) || { username, email: '' };
    }
    return email ? { username: email.split('@')[0], email } : null;
}

/** Posts authored by a given username / email, newest first. */
function postsForUser(username?: string, email?: string): AnyRecord[] {
    return getState()
        .posts.filter((p) => {
            if (username && p.username === username) return true;
            if (p.is_anonymous) return false;
            const pd = p.user_data || {};
            if (email && String(pd.email || '').toLowerCase() === email.toLowerCase()) return true;
            if (username && pd.username === username) return true;
            return false;
        })
        .map(enrichPost)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

/** Paginate a post list using the ?page=&limit= query params. */
function paginate(list: AnyRecord[], query: URLSearchParams) {
    const page = Math.max(1, Number(query.get('page') || 1));
    const limit = Math.max(1, Number(query.get('limit') || 10));
    const start = (page - 1) * limit;
    const slice = list.slice(start, start + limit);
    return {
        message: 'Posts fetched successfully',
        posts: slice,
        count: slice.length,
        total: list.length,
        has_next: start + limit < list.length,
        has_previous: page > 1,
        page,
        limit,
    };
}

/** Deterministic 14-day vote-accrual history that ends exactly at `total`. */
function buildVoteHistory(total: number): { date: string; votes: number }[] {
    const days = 14;
    const out: { date: string; votes: number }[] = [];
    const base = new Date();
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(base);
        d.setDate(base.getDate() - i);
        const ratio = (days - 1 - i) / (days - 1); // 0..1 across the window
        const eased = 0.55 + 0.45 * ratio;
        out.push({ date: d.toISOString().slice(0, 10), votes: Math.max(0, Math.round(total * eased)) });
    }
    if (out.length) out[out.length - 1].votes = total;
    return out;
}

/** Party linked to the current demo account (matched by leader name / username). */
function currentParty(state: MockState, cu: AnyRecord | null): AnyRecord | null {
    if (!cu) return null;
    return (
        state.parties.find((p) => (cu.full_name && p.party_leader === cu.full_name)) ||
        state.parties.find((p) => p.party_leader === cu.username) ||
        state.parties.find((p) => p.id === cu.party_id) ||
        null
    );
}

/** Candidate linked to the current demo account (matched by candidate name). */
function currentCandidate(state: MockState, cu: AnyRecord | null): AnyRecord | null {
    if (!cu) return null;
    return (
        state.candidates.find((c) => (cu.full_name && c.candidate_name === cu.full_name)) ||
        state.candidates.find((c) => c.id === cu.candidate_id) ||
        null
    );
}

/* -------------------------------------------------------------------------- */
/*                                ROUTER LOGIC                                */
/* -------------------------------------------------------------------------- */

async function handleMock(pathname: string, method: string, init: RequestInit | undefined, query: URLSearchParams): Promise<Response> {
    const state = getState();
    const segs = pathname.replace(/^\/somaapp\//, '').replace(/\/$/, '').split('/').filter(Boolean);
    const action = segs[0] || '';
    const paramId = segs[1] ? Number(segs[1]) : undefined;
    const m = (method || 'GET').toUpperCase();

    const parseBody = (): AnyRecord => {
        if (!init?.body) return {};
        try {
            return typeof init.body === 'string' ? JSON.parse(init.body) : {};
        } catch {
            return {};
        }
    };

    switch (action) {
        /* ------------------------------ READS ----------------------------- */
        case 'get-all-parties':
            return json({ message: 'Parties fetched successfully', parties: state.parties, count: state.parties.length });

        case 'get-all-candidates':
            return json({ message: 'Candidates fetched successfully', candidates: state.candidates, count: state.candidates.length });

        case 'get-all-users':
            return json({ message: 'Users fetched successfully', users: state.users });

        case 'get-my-posts': {
            const cu = resolveCurrentUser();
            const list = cu ? postsForUser(cu.username, cu.email) : [];
            return json(paginate(list, query));
        }

        case 'get-user-profile': {
            const u = state.users.find((x) => x.id === paramId);
            if (!u) return json({ error: 'User not found' }, 404);
            return json({
                id: u.id,
                username: u.username,
                email: u.email,
                full_name: u.full_name || '',
                profile_picture: u.profile_picture || '',
                bio: u.bio || '',
                structure: u.structure || '',
                user_facebook: u.user_facebook || '',
                user_instagram: u.user_instagram || '',
                user_x_twitter: u.user_x_twitter || '',
                user_threads: u.user_threads || '',
                user_youtube: u.user_youtube || '',
                user_linkedin: u.user_linkedin || '',
                user_tiktok: u.user_tiktok || '',
            });
        }

        case 'get-user-posts': {
            const u = state.users.find((x) => x.id === paramId);
            const list = u ? postsForUser(u.username, u.email) : [];
            return json(paginate(list, query));
        }

        case 'get-all-posts': {
            const page = Math.max(1, Number(query.get('page') || 1));
            const limit = Math.max(1, Number(query.get('limit') || 10));
            const all = state.posts.map(enrichPost).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
            const start = (page - 1) * limit;
            const slice = all.slice(start, start + limit);
            return json({
                message: 'Posts fetched successfully',
                posts: slice,
                count: slice.length,
                total: all.length,
                has_next: start + limit < all.length,
                has_previous: page > 1,
                page,
                limit,
            });
        }

        case 'search-posts': {
            const q = (query.get('q') || '').toLowerCase().trim();
            const results = state.posts
                .map(enrichPost)
                .filter((p) => !q || String(p.content || '').toLowerCase().includes(q) || String(p.username || '').toLowerCase().includes(q));
            return json({ message: 'Search complete', posts: results, count: results.length });
        }

        /* ------------------------------ WRITES ---------------------------- */
        case 'upvote-post': {
            const post = state.posts.find((p) => p.id === paramId);
            if (!post) return json({ error: 'Post not found' }, 404);
            post.upvotes = (post.upvotes || 0) + 1;
            saveState();
            return json({ message: 'Post upvoted', new_upvotes: post.upvotes, action: 'upvoted' });
        }

        case 'downvote-post': {
            const post = state.posts.find((p) => p.id === paramId);
            if (!post) return json({ error: 'Post not found' }, 404);
            post.downvotes = (post.downvotes || 0) + 1;
            saveState();
            return json({ message: 'Post downvoted', new_downvotes: post.downvotes, action: 'downvoted' });
        }

        case 'comment-post': {
            const post = state.posts.find((p) => p.id === paramId);
            if (!post) return json({ error: 'Post not found' }, 404);
            const body = parseBody();
            const comment = {
                id: Date.now(),
                username: body.username || 'you',
                full_name: body.full_name || body.fullName || 'You',
                profile_picture: body.profile_picture || '',
                content: body.content || body.text || '',
                text: body.content || body.text || '',
                timestamp: new Date().toISOString(),
            };
            post.comments = [...(post.comments || []), comment];
            saveState();
            return json({ message: 'Comment added successfully', comment });
        }

        case 'create-post': {
            const body = parseBody();
            const ud = body.user_data || {};
            const maxId = state.posts.reduce((mx, p) => Math.max(mx, p.id || 0), 0);
            const newPost = {
                id: maxId + 1,
                username: body.is_anonymous ? 'Anonymous' : (ud.username || 'you'),
                profile_picture: body.is_anonymous ? '' : (ud.profilePicture || ''),
                content: body.content || '',
                images: body.images || [],
                videos: body.videos || [],
                is_anonymous: !!body.is_anonymous,
                user_data: ud,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                upvotes: 0,
                downvotes: 0,
                comments: [],
            };
            state.posts.unshift(newPost);
            saveState();
            return json({ message: 'Post created successfully', post: enrichPost(newPost) });
        }

        case 'delete-post': {
            const idx = state.posts.findIndex((p) => p.id === paramId);
            if (idx === -1) return json({ error: 'Post not found' }, 404);
            state.posts.splice(idx, 1);
            saveState();
            return json({ message: 'Post deleted successfully' });
        }

        case 'register-party': {
            const body = parseBody();
            const maxId = state.parties.reduce((mx, p) => Math.max(mx, p.id || 0), 0);
            const party = {
                id: maxId + 1,
                party_name: body.party_name || 'New Party',
                manifesto: body.manifesto || '',
                party_leader: body.party_leader || '',
                structure: body.structure || 'Alice SRC',
                logo: body.logo || '',
                votes: 0,
                supporters_count: 0,
                supporters: [],
                website: body.website || '', facebook: body.facebook || '', twitter: body.twitter || '',
                instagram: body.instagram || '', linkedin: body.linkedin || '', youtube: body.youtube || '',
                tiktok: body.tiktok || '', x: body.x || '', threads: body.threads || '',
            };
            state.parties.push(party);
            saveState();
            return json({ message: 'Party registered successfully', party });
        }

        case 'register-candidate': {
            const body = parseBody();
            const maxId = state.candidates.reduce((mx, c) => Math.max(mx, c.id || 0), 0);
            const candidate = {
                id: maxId + 1,
                candidate_name: body.candidate_name || 'New Candidate',
                manifesto: body.manifesto || '',
                department: body.department || '',
                structure: body.structure || 'Alice SRC',
                profile_picture: body.profile_picture || '',
                votes: 0,
                supporters_count: 0,
                supporters: [],
                website: body.website || '', facebook: body.facebook || '', twitter: body.twitter || '',
                instagram: body.instagram || '', linkedin: body.linkedin || '', youtube: body.youtube || '',
                tiktok: body.tiktok || '', x: body.x || '', threads: body.threads || '',
            };
            state.candidates.push(candidate);
            saveState();
            return json({ message: 'Candidate registered successfully', candidate });
        }

        /* ------------------------------- STATS ---------------------------- */
        case 'get-user-stats':
            return json({
                message: 'User statistics fetched successfully',
                total_users: 1250, growth_percentage: 12.5, growth_direction: 'up',
                current_month_users: 148, previous_month_users: 120,
            });

        case 'get-party-stats':
            return json({
                message: 'Party statistics fetched successfully',
                total_parties: state.parties.length, growth_percentage: 8.3, growth_direction: 'up',
            });

        case 'get-candidate-stats':
            return json({
                message: 'Candidate statistics fetched successfully',
                total_candidates: state.candidates.length, growth_percentage: 4.5, growth_direction: 'up',
            });

        case 'get-impressions-stats': {
            const imp = buildSeedImpressions();
            return json({
                message: 'Impression statistics fetched successfully',
                total_impressions: imp.total,
                today_impressions: imp.today,
                daily_impressions: imp.daily,
            });
        }

        /* --------------------------- ROLE DASHBOARDS ---------------------- */
        case 'get-party-dashboard': {
            const cu = resolveCurrentUser();
            const ranked = [...state.parties].sort((a, b) => (b.votes || 0) - (a.votes || 0));
            // Fall back to the top-ranked party so the dashboard (and its graphs)
            // are always populated for any demo account, even without a link.
            const party = currentParty(state, cu) ?? ranked[0] ?? null;
            if (!party) return json({ error: 'No party is linked to this account.' }, 404);
            const rank = ranked.findIndex((p) => p.id === party.id) + 1;
            const posts = cu ? postsForUser(cu.username, cu.email) : [];
            const engagement = posts.reduce((s, p) => s + (p.upvotes || 0) + (p.downvotes || 0) + (p.comments?.length || 0), 0);
            return json({
                message: 'Party dashboard fetched successfully',
                party,
                rank,
                total_parties: state.parties.length,
                total_votes: party.votes || 0,
                supporters: party.supporters_count || party.votes || 0,
                vote_history: buildVoteHistory(party.votes || 0),
                posts,
                posts_count: posts.length,
                engagement,
            });
        }

        case 'get-candidate-dashboard': {
            const cu = resolveCurrentUser();
            const ranked = [...state.candidates].sort((a, b) => (b.votes || 0) - (a.votes || 0));
            // Fall back to the top-ranked candidate so the dashboard (and its
            // graphs) are always populated for any demo account.
            const candidate = currentCandidate(state, cu) ?? ranked[0] ?? null;
            if (!candidate) return json({ error: 'No candidacy is linked to this account.' }, 404);
            const rank = ranked.findIndex((c) => c.id === candidate.id) + 1;
            const posts = cu ? postsForUser(cu.username, cu.email) : [];
            const engagement = posts.reduce((s, p) => s + (p.upvotes || 0) + (p.downvotes || 0) + (p.comments?.length || 0), 0);
            return json({
                message: 'Candidate dashboard fetched successfully',
                candidate,
                rank,
                total_candidates: state.candidates.length,
                total_votes: candidate.votes || 0,
                supporters: candidate.supporters_count || candidate.votes || 0,
                vote_history: buildVoteHistory(candidate.votes || 0),
                posts,
                posts_count: posts.length,
                engagement,
            });
        }

        /* ------------------------------ MISC ------------------------------ */
        case 'track-impressions':
            return json({ message: 'Impression tracked', success: true });

        case 'update-profile-picture':
            return json({ message: 'Profile picture updated successfully', success: true });

        case 'login': {
            const body = parseBody();
            const u = state.users.find((x) => x.email === String(body.email || '').toLowerCase());
            return json({ jwt: 'mock_jwt_' + (u ? u.username : Date.now()), message: 'Login successful', otp_required: false });
        }

        case 'signup':
            return json({ jwt: 'mock_jwt_' + Date.now(), message: 'User created successfully', otp_required: false });

        case 'logout':
            return json({ message: 'Logged out successfully' });

        case 'verify-otp':
            return json({ message: 'OTP verified successfully', success: true });

        case 'check-existing-user':
            return json({ message: 'Username and email are available' });

        case 'user':
            // Not used when the hardcoded mock login is active; treat as unauthenticated.
            return json({ detail: 'Authentication credentials were not provided.' }, 401);

        default:
            // Safe generic responses so unknown endpoints never hit the network.
            if (m === 'GET') return json({ message: 'ok' });
            return json({ message: 'ok', success: true });
    }
}

/* -------------------------------------------------------------------------- */
/*                             INSTALL INTERCEPTOR                            */
/* -------------------------------------------------------------------------- */

const INSTALL_FLAG = '__boxMockApiInstalled__';

export function installMockApi() {
    if (typeof window === 'undefined') return;
    const w = window as any;
    if (w[INSTALL_FLAG]) return;
    w[INSTALL_FLAG] = true;

    const originalFetch = window.fetch.bind(window);

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const url = typeof input === 'string'
            ? input
            : input instanceof URL
                ? input.toString()
                : (input as Request).url;

        // Only intercept our own API surface.
        if (!url || !url.includes('/somaapp/')) {
            return originalFetch(input as RequestInfo, init);
        }

        // Warm the store (initialises seed + localStorage) then route.
        getState();
        const method = init?.method
            || (typeof input !== 'string' && !(input instanceof URL) ? (input as Request).method : 'GET');

        let parsed: URL;
        try {
            parsed = new URL(url, window.location.origin);
        } catch {
            return originalFetch(input as RequestInfo, init);
        }

        try {
            return await handleMock(parsed.pathname, method, init, parsed.searchParams);
        } catch (err) {
            console.error('[box-mock-api] handler error:', err);
            return json({ error: 'Mock API error' }, 500);
        }
    };

    // eslint-disable-next-line no-console
    console.info('%c[Box] Frontend mock API active — no backend required.', 'color:#16a34a;font-weight:bold');
}
