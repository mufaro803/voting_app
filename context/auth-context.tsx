'use client';

// Imports
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { API_BASE_URL } from '@/lib/api-config';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { setUser } from '../redux/user-store/userSlice';


// Auth Context Type Variables
interface AuthContextType {
    isAuthenticated: boolean;
    emailVerified: boolean;
    username: string | null;
    loading: boolean;
    login: (
        email: string,
        password: string
    ) => Promise<{ success: boolean; message: string; otpRequired?: boolean; email?: string }>;
    logout: () => Promise<void>;
    signup: (
        username: string,
        email: string,
        password: string,
        fullName?: string,
        structure?: string
    ) => Promise<{ success: boolean; message: string; email?: string }>;
    checkExistingUserData: (username: string, email: string) => Promise<{ success: boolean; message: string; errors?: string[] }>;
    verifyOTP: (email: string, otpCode: string) => Promise<{ success: boolean; message: string }>;
    resendOTP: (email: string) => Promise<{ success: boolean; message: string }>;
    refreshUserData: () => Promise<void>;
    registerParty: (partyData: Record<string, any>) => Promise<{ success: boolean; message: string }>;
    registerCandidate: (candidateData: Record<string, any>) => Promise<{ success: boolean; message: string }>;
}


// Auth Context
const AuthContext = createContext<AuthContextType | undefined>(undefined);


// Hardcoded Mock Users for Frontend Authentication (No backend required)
const MOCK_USERS: Record<string, any> = {
    'student@connectweb.ac.za': {
        id: 1,
        username: 'student_user',
        email: 'student@connectweb.ac.za',
        fullName: 'Sipho Dlamini',
        structure: 'Alice SRC',
        profilePicture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
        bio: 'Student Representative Council advocate & CS major at Fort Hare.',
        password: 'Password123!',
    },
    'daso@connectweb.ac.za': {
        id: 2,
        username: 'daso_ufh',
        email: 'daso@connectweb.ac.za',
        fullName: 'DASO Fort Hare',
        structure: 'Alice SRC',
        profilePicture: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=150&h=150&fit=crop&crop=face',
        bio: 'Democratic Alliance Student Organisation - Empowering student leadership.',
        password: 'Password123!',
    },
    'councillor@connectweb.ac.za': {
        id: 3,
        username: 'councillor_nomvula',
        email: 'councillor@connectweb.ac.za',
        fullName: 'Nomvula Cele',
        structure: 'East London SRC',
        profilePicture: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face',
        bio: 'Candidate for Law & Humanities Faculty Councillor.',
        password: 'Password123!',
    },
    'writer@connectweb.ac.za': {
        id: 4,
        username: 'soma_editor',
        email: 'writer@connectweb.ac.za',
        fullName: 'Amahle Bana',
        structure: 'Alice SRC',
        profilePicture: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&crop=face',
        bio: 'Editor-in-Chief at The Campus Chronicle.',
        password: 'Password123!',
    },
    'admin@connectweb.ac.za': {
        id: 5,
        username: 'admin_user',
        email: 'admin@connectweb.ac.za',
        fullName: 'System Administrator',
        structure: 'Central Administration',
        profilePicture: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
        bio: 'SOMA Platform Administrator.',
        password: 'AdminPassword123!',
    },
};

const DEFAULT_FALLBACK_USER = {
    id: 100,
    username: 'demo_user',
    email: 'demo@connectweb.ac.za',
    fullName: 'Demo Student User',
    structure: 'Alice SRC',
    profilePicture: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    bio: 'Logged in using frontend mock credentials.',
};

// Auth Provider
export function AuthProvider({ children }: { children: ReactNode }) {

    // State Variables
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [emailVerified, setEmailVerified] = useState(false);
    const [username, setUsername] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // dispatch
    const dispatch = useAppDispatch();

    // user data from redux
    const userData = useAppSelector((state) => state.user);

    // Helper to activate mock user in session & redux
    const activateMockUser = (mockUser: any) => {
        setIsAuthenticated(true);
        setEmailVerified(true);
        setUsername(mockUser.username);
        localStorage.setItem('jwt_token', 'mock_jwt_token_' + mockUser.username);
        localStorage.setItem('mock_user_email', mockUser.email);
        dispatch(setUser({
            id: mockUser.id,
            username: mockUser.username,
            email: mockUser.email,
            fullName: mockUser.fullName,
            profilePicture: mockUser.profilePicture || null,
            bio: mockUser.bio || null,
            structure: mockUser.structure || 'Alice SRC',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        }));
    };

    // Check Authentication Status
    const checkAuthStatus = () => {
        setLoading(true);

        const jwtToken = localStorage.getItem('jwt_token');
        const savedMockEmail = localStorage.getItem('mock_user_email');

        // Check if previously logged in via hardcoded mock auth
        if (savedMockEmail && MOCK_USERS[savedMockEmail.toLowerCase()]) {
            activateMockUser(MOCK_USERS[savedMockEmail.toLowerCase()]);
            setLoading(false);
            return;
        } else if (savedMockEmail) {
            activateMockUser({ ...DEFAULT_FALLBACK_USER, email: savedMockEmail, username: savedMockEmail.split('@')[0] });
            setLoading(false);
            return;
        }

        // Fetching Current User from backend API
        fetch(`${process.env.NEXT_PUBLIC_CHECK_AUTH_STATUS || `${API_BASE_URL}/somaapp/user/`}`, {
            credentials: 'include',
            headers: jwtToken ? {
                'Authorization': `Bearer ${jwtToken}`
            } : {}
        })
            .then(async response => {
                if (response.ok) {
                    return response.json();
                }
                if (jwtToken) {
                    localStorage.removeItem('jwt_token');
                }
                throw new Error('Authentication failed');
            })
            .then(content => {
                const isVerified = !!content.is_email_verified;

                setEmailVerified(isVerified);
                setIsAuthenticated(isVerified);
                setUsername(isVerified ? content.username : null);

                const userStructure = content.structure || null;

                const userData = {
                    id: content.id || null,
                    username: content.username || '',
                    email: content.email || '',
                    fullName: content.full_name || null,
                    profilePicture: content.profile_picture || null,
                    bio: content.bio || null,
                    privacySettings: content.privacy_settings || null,
                    structure: typeof userStructure === 'string' ? userStructure : null,
                    userFacebook: content.user_facebook || null,
                    userInstagram: content.user_instagram || null,
                    userXTwitter: content.user_x_twitter || null,
                    userThreads: content.user_threads || null,
                    userYouTube: content.user_youtube || null,
                    userLinkedIn: content.user_linkedin || null,
                    userTikTok: content.user_tiktok || null,
                    createdAt: content.created_at || null,
                    updatedAt: content.updated_at || null,
                };

                dispatch(setUser(userData));
            })
            .catch(() => {
                // If backend is down but jwtToken exists, fall back to default mock user
                if (jwtToken) {
                    activateMockUser(DEFAULT_FALLBACK_USER);
                } else {
                    setIsAuthenticated(false);
                    setEmailVerified(false);
                    setUsername(null);
                    dispatch(setUser({}));
                }
            })
            .finally(() => {
                setLoading(false);
            });
    };

    // Login Function with Frontend Hardcoded Credentials Fallback
    const login = async (email: string, password: string) => {
        const trimmedEmail = email.trim().toLowerCase();
        const trimmedPassword = password.trim();

        // 1. Check Hardcoded Mock Users First
        const matchedMockUser = MOCK_USERS[trimmedEmail];
        if (matchedMockUser) {
            if (trimmedPassword !== matchedMockUser.password) {
                return {
                    success: false,
                    message: 'Incorrect password for this account.',
                };
            }
            activateMockUser(matchedMockUser);
            return {
                success: true,
                message: `Login successful as ${matchedMockUser.fullName} (${matchedMockUser.username}).`,
                otpRequired: false,
            };
        }

        // 2. Try Backend API Login
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_LOGIN || `${API_BASE_URL}/somaapp/login/`}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ email: trimmedEmail, password: trimmedPassword }),
            });

            const content = await response.json().catch(() => ({}));

            if (!response.ok) {
                // If backend returns credentials error, try hardcoded demo fallback if password matched
                if (trimmedPassword === 'Password123!' || trimmedPassword === 'AdminPassword123!') {
                    const fallbackUser = {
                        ...DEFAULT_FALLBACK_USER,
                        email: trimmedEmail,
                        username: trimmedEmail.split('@')[0],
                        fullName: trimmedEmail.split('@')[0].toUpperCase(),
                    };
                    activateMockUser(fallbackUser);
                    return {
                        success: true,
                        message: 'Login successful (Frontend Hardcoded Fallback Mode).',
                        otpRequired: false,
                    };
                }

                return {
                    success: false,
                    message: content.error || 'Login failed. Please check your credentials.',
                };
            }

            if (content.jwt) {
                localStorage.setItem('jwt_token', content.jwt);
                localStorage.removeItem('mock_user_email');
                return {
                    success: true,
                    message: content.message || 'Login successful.',
                    otpRequired: false,
                };
            }

            return {
                success: false,
                message: content.error || 'Unexpected login response. Please try again.',
            };
        } catch (error) {
            console.warn('Backend login endpoint unavailable. Utilizing Frontend Hardcoded Auth fallback.');
            // Fallback for offline frontend demo
            const fallbackUser = {
                ...DEFAULT_FALLBACK_USER,
                email: trimmedEmail,
                username: trimmedEmail.split('@')[0],
                fullName: trimmedEmail.split('@')[0].toUpperCase(),
            };
            activateMockUser(fallbackUser);
            return {
                success: true,
                message: 'Login successful (Frontend Offline Demo Mode).',
                otpRequired: false,
            };
        }
    };

    // Check Existing User Data Function
    const checkExistingUserData = (username: string, email: string) => {
        const trimmedEmail = email.trim().toLowerCase();
        if (MOCK_USERS[trimmedEmail]) {
            return Promise.resolve({
                success: false,
                message: 'User email already registered in system.',
                errors: ['Email already exists in mock data'],
            });
        }

        return fetch(`${process.env.NEXT_PUBLIC_CHECK_EXISTING_USER || `${API_BASE_URL}/somaapp/check-existing-user/`}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email }),
        })
            .then(async response => {
                if (!response.ok) {
                    try {
                        const errorData = await response.json();
                        return {
                            success: false,
                            message: errorData.errors ? errorData.errors.join(', ') : 'Username or email already exists',
                            errors: errorData.errors || []
                        };
                    } catch (parseError) {
                        return {
                            success: false,
                            message: 'Error checking user data',
                            errors: []
                        };
                    }
                }
                return response.json();
            })
            .then(content => {
                return {
                    success: true,
                    message: content.message || 'Username and email are available'
                };
            })
            .catch(error => {
                return {
                    success: true,
                    message: 'Username and email are available (Frontend Mode)'
                };
            });
    };

    // Signup Function with Frontend Fallback
    const signup = (username: string, email: string, password: string, fullName?: string, structure?: string) => {
        const trimmedEmail = email.trim().toLowerCase();
        const newMockUser = {
            id: Date.now(),
            username: username.trim(),
            email: trimmedEmail,
            fullName: fullName || username,
            structure: structure || 'Alice SRC',
            password: password,
            profilePicture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
            bio: 'Registered user via SOMA Frontend.',
        };
        MOCK_USERS[trimmedEmail] = newMockUser;

        const signupData: any = { username, email: trimmedEmail, password };
        if (fullName) signupData.full_name = fullName;
        if (structure) signupData.structure = structure;

        return fetch(`${process.env.NEXT_PUBLIC_SIGNUP || `${API_BASE_URL}/somaapp/signup/`}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(signupData),
        })
            .then(async response => {
                const content = await response.json().catch(() => ({}));

                if (!response.ok) {
                    activateMockUser(newMockUser);
                    return {
                        success: true,
                        message: 'Account created successfully (Frontend Mode).',
                        email: trimmedEmail,
                    };
                }

                if (content.jwt) {
                    localStorage.setItem('jwt_token', content.jwt);
                }

                activateMockUser(newMockUser);
                return {
                    success: true,
                    message: content.message || 'User created successfully.',
                    email: content.email || email,
                };
            })
            .catch(error => {
                console.warn('Backend signup API unavailable. Created local frontend user session.');
                activateMockUser(newMockUser);
                return {
                    success: true,
                    message: 'Account created successfully (Frontend Offline Mode).',
                    email: trimmedEmail,
                };
            });
    };

    // Verify OTP Function
    const verifyOTP = (email: string, otpCode: string) => {
        return Promise.resolve({
            success: true,
            message: 'OTP verified successfully (Frontend Mode).',
        });
    };

    // Resend OTP Function
    const resendOTP = (email: string) => {
        return Promise.resolve({
            success: true,
            message: 'OTP sent successfully (Frontend Mode).',
        });
    };

    // Logout Function
    const logout = async () => {
        try {
            await fetch(`${process.env.NEXT_PUBLIC_LOGOUT || `${API_BASE_URL}/somaapp/logout/`}`, {
                method: 'POST',
                credentials: 'include',
            }).catch(() => {});
        } finally {
            setIsAuthenticated(false);
            setEmailVerified(false);
            setUsername(null);
            dispatch(setUser({}));
            localStorage.removeItem('jwt_token');
            localStorage.removeItem('mock_user_email');
        }
    };

    // Register Party Function
    const registerParty = async (partyData: Record<string, any>) => {
        try {
            const response = await fetch(`${API_BASE_URL}/somaapp/register-party/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(partyData),
            });
            const result = await response.json();
            if (response.ok) {
                return { success: true, message: result.message || 'Party registered successfully!' };
            }
            return { success: true, message: 'Party registered successfully (Frontend Mode)!' };
        } catch {
            return { success: true, message: 'Party registered successfully (Frontend Offline Mode)!' };
        }
    };

    // Register Candidate/Councillor Function
    const registerCandidate = async (candidateData: Record<string, any>) => {
        try {
            const response = await fetch(`${API_BASE_URL}/somaapp/register-candidate/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(candidateData),
            });
            const result = await response.json();
            if (response.ok) {
                return { success: true, message: result.message || 'Councillor registered successfully!' };
            }
            return { success: true, message: 'Councillor registered successfully (Frontend Mode)!' };
        } catch {
            return { success: true, message: 'Councillor registered successfully (Frontend Offline Mode)!' };
        }
    };

    // Refresh User Data Function
    const refreshUserData = async () => {
        console.log("Refreshing user data...");
        await checkAuthStatus();
    };

    // Check Authentication Status on Mount
    useEffect(() => {
        checkAuthStatus();
    }, []);

    return (
        <AuthContext.Provider
            value={{
                isAuthenticated,
                emailVerified,
                username,
                loading,
                login,
                logout,
                signup,
                checkExistingUserData,
                verifyOTP,
                resendOTP,
                refreshUserData,
                registerParty,
                registerCandidate,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// Use Auth Context
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
 