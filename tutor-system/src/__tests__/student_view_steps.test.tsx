import { transferAssessmentService } from '../services/transferAssessmentService';
import React from 'react';
import { defineFeature, loadFeature } from 'jest-cucumber';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import '@testing-library/jest-dom';

import { AuthProvider } from '../contexts/AuthContext';
import { RoomProvider } from '../contexts/RoomContext';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabase';
import StudentView from '../pages/StudentView';
import RoomPagePost from '../pages/RoomPagePost';
import { BEHAVIOR_TEST_ROOM_MARKER } from '../utils/behaviorTestRooms';
jest.mock('../services/transferAssessmentService', () => ({ transferAssessmentService: { joinRoom: jest.fn() } }));

const feature = loadFeature('./features/student_view.feature');

// --- Mocks ---
jest.mock('../services/supabase');
jest.mock('../contexts/AuthContext', () => ({
    ...jest.requireActual('../contexts/AuthContext'),
    useAuth: jest.fn(),
}));

const mockSupabaseClient = supabase as jest.Mocked<typeof supabase>;

// Helper to track navigation
let location: any;
const LocationDisplay = () => {
    location = useLocation();
    return null;
};

// Test App without Router
const TestApp = () => (
    <AuthProvider>
        <RoomProvider>
            <Routes>
                <Route path="/student" element={<StudentView />} />
                <Route path="/room/:roomId" element={<RoomPagePost />} />
            </Routes>
            <LocationDisplay />
        </RoomProvider>
    </AuthProvider>
);

// Helper for mocking the query chain
const mockQuery = (data: any[] | null, error: any = null): any => ({
    select: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    not: jest.fn().mockReturnThis(),
    order: jest.fn().mockResolvedValue({ data, error }),
    single: jest.fn().mockResolvedValue({ data, error }),
    maybeSingle: jest.fn().mockResolvedValue({ data: data?.[0] || null, error: null }),
    then: (resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) =>
        Promise.resolve({ data: data || [], error: null }).then(resolve, reject),
});

defineFeature(feature, test => {
    let mockUser: any;
    let mockRoomsData: any[];
    let mockSessionsData: any;
    let realtimeCallback: ((payload: any) => void) | null = null;

    beforeEach(() => {
        jest.clearAllMocks();
        (transferAssessmentService.joinRoom as jest.Mock).mockResolvedValue({ room_role: 'student' });
        mockUser = { id: 's-1', email: 'student@test.com' };
        mockRoomsData = [];
        mockSessionsData = null;
        realtimeCallback = null;
        location = null;

        (useAuth as jest.Mock).mockReturnValue({ user: mockUser, loading: false, userRole: 'student' });

        mockSupabaseClient.from.mockImplementation((tableName: string) => {
            if (tableName === 'rooms') return mockQuery(mockRoomsData);
            if (tableName === 'sessions') {
                const error = mockSessionsData ? null : { code: 'PGRST116' };
                return mockQuery(mockSessionsData, error);
            }
            return mockQuery([]);
        });

        const mockSubscription: any = {
            on: jest.fn().mockImplementation((event, config, callback) => {
                if (config.table === 'rooms' || config.table === 'sessions') {
                    realtimeCallback = callback;
                }
                return mockSubscription;
            }),
            subscribe: jest.fn().mockReturnValue({
                unsubscribe: jest.fn()
            }),
        };
        mockSupabaseClient.channel.mockReturnValue(mockSubscription as any);
    });

    const renderStudentView = () => {
        render(
            <MemoryRouter initialEntries={['/student']}>
                <TestApp />
            </MemoryRouter>
        );
    };

    // Scenario Implementations
    test('Student selects their role and sees the dashboard with a loading state', ({ given, when, then, and }) => {
        given('a user is authenticated', () => {
            // User is already mocked as authenticated in beforeEach
        });
        
        when('the user logs in and selects the "Student" role', () => {
            renderStudentView();
        });

        then('the student dashboard should initially display a "Loading rooms..." message', () => {
            expect(screen.getByText(/Loading/i)).toBeInTheDocument();
        });

        and('then the page should display "Available Rooms"', async () => {
            await waitFor(() => {
                expect(screen.getByText("Available Rooms")).toBeInTheDocument();
            });
        });
    });

    test('Student sees a list of available rooms', ({ given, and, when, then }) => {
        given('a user is authenticated', () => {
            // User is already mocked as authenticated in beforeEach
        });
        given('the user is logged in as a "Student"', () => {
            // Already handled by useAuth mock in beforeEach
        });
        and('a tutor has created a room with title "Phishing 101"', () => {
            mockRoomsData = [{ id: 'r-1', title: 'Phishing 101', is_active: true }];
        });
        when('the student is on the dashboard', () => {
            renderStudentView();
        });
        then('the student should see the room "Phishing 101" in the list', async () => {
            await waitFor(() => {
                expect(screen.getByText("Phishing 101")).toBeInTheDocument();
            });
        });
    });

    test('Student sees an updated message when no rooms are available', ({ given, and, when, then }) => {
        given('a user is authenticated', () => {
            // User is already mocked as authenticated in beforeEach
        });
        given('the user is logged in as a "Student"', () => {
            // Already handled by useAuth mock in beforeEach
        });
        and('no active rooms are available', () => {
            mockRoomsData = [];
        });

        when('the student is on the dashboard', () => {
            renderStudentView();
        });

        then('the student should see the message "No rooms available"', async () => {
            await waitFor(() => {
                expect(screen.getByText("No rooms available")).toBeInTheDocument();
            });
        });

        and('the student should see the message "Please wait for a tutor to create a room."', async () => {
            await waitFor(() => {
                expect(screen.getByText("Please wait for a tutor to create a room.")).toBeInTheDocument();
            });
        });
    });

    test('Student sees a new room appear in real-time', ({ given, when, then }) => {
        given('a user is authenticated', () => {
            // User is already mocked as authenticated in beforeEach
        });
        
        given('the student is on the dashboard viewing an empty list of rooms', () => {
            renderStudentView();
        });
        when('a tutor creates a new room with title "Live Hacking Demo"', async () => {
            await waitFor(() => expect(realtimeCallback).toEqual(expect.any(Function)), { timeout: 4000 });
            mockRoomsData = [{ id: 'r-2', title: 'Live Hacking Demo', is_active: true }];
            await act(async () => realtimeCallback!({ eventType: 'INSERT', new: mockRoomsData[0] }));
        });
        then('the "Live Hacking Demo" room should appear in the list automatically without a page refresh', async () => {
            await waitFor(() => {
                expect(screen.getByText("Live Hacking Demo")).toBeInTheDocument();
            });
        });
    });

    test('Student sees a room is full', ({ given, and, when, then }) => {
        given('a user is authenticated', () => {
            // User is already mocked as authenticated in beforeEach
        });
        given('the user is logged in as a "Student"', () => {
            // Already handled by useAuth mock in beforeEach
        });
        and('the "Phishing 101" room is full', () => {
            mockRoomsData = [{ id: 'r-1', title: 'Phishing 101', is_active: true }];
            mockSessionsData = [
                { room_id: 'r-1', student_id: 'student-2', status: 'active' }
            ];
            mockSupabaseClient.from.mockImplementation((tableName: string) => {
                if (tableName === 'rooms') return mockQuery(mockRoomsData);
                if (tableName === 'sessions') return mockQuery(mockSessionsData);
                return mockQuery([]);
            });
        });

        when('the student views the list of available rooms', () => {
            renderStudentView();
        });

        then('the "Observe Room" button for the "Phishing 101" room should be enabled', async () => {
            await waitFor(() => {
                const joinButton = screen.getByRole('button', { name: /observe room/i });
                expect(joinButton).toBeEnabled();
            });
        });

        and('the student should see an "Observer Available" status indicator for that room', async () => {
            await waitFor(() => {
                expect(screen.getByText(/Observer Available/)).toBeInTheDocument();
            });
        });
    });

    test('Student fails to join a room due to an error', ({ given, and, when, then }) => {
        given('a user is authenticated', () => {
            // User is already mocked as authenticated in beforeEach
        });
        given('the user is logged in as a "Student"', () => {
            // Already handled by useAuth mock in beforeEach
        });
        and('the system will produce an error when they try to join "Phishing 101"', () => {
            (transferAssessmentService.joinRoom as jest.Mock).mockRejectedValue(new Error('Insert failed'));
            mockRoomsData = [{ id: 'r-1', title: 'Phishing 101', is_active: true }];
            const mockInsert = jest.fn(() => ({
                select: jest.fn().mockResolvedValue({ data: null, error: { message: 'Insert failed' } })
            }));

            mockSupabaseClient.from.mockImplementation((tableName: string) => {
                if (tableName === 'rooms') return mockQuery(mockRoomsData);
                if (tableName === 'sessions') {
                    const query = mockQuery(null, { code: 'PGRST116' }); // No existing session
                    return { ...query, insert: mockInsert };
                }
                return mockQuery([]);
            });
        });

        when('the student clicks the "Join" button for the "Phishing 101" room', async () => {
            renderStudentView();
            await waitFor(() => screen.getByText("Phishing 101"));
            fireEvent.click(screen.getByRole('button', { name: /join/i }));
        });

        then('the student should see an error message "Failed to join the room: Insert failed"', async () => {
            await waitFor(() => {
                expect(screen.getByText("Failed to join the room. Please try again.")).toBeInTheDocument();
            });
        });
    });

    test('Student joins a room successfully', ({ given, and, when, then }) => {
        given('a user is authenticated', () => {
            // User is already mocked as authenticated in beforeEach
        });
        given('a user is logged in as a "Student"', () => {
            // Already handled by useAuth mock in beforeEach
        });
        and('the "Phishing 101" room is available and not full', () => {
            mockRoomsData = [{ id: 'r-1', title: 'Phishing 101', is_active: true, assessment_timing: 'exit', assessment_timing_locked: false, in_room_assessment_enabled: false }];
            mockSessionsData = null;
            
            // Mock successful insert for joining
            const mockInsert = jest.fn(() => ({
                select: jest.fn().mockResolvedValue({ data: [{ id: 'session-1' }], error: null })
            }));
            mockSupabaseClient.from.mockImplementation((tableName: string) => {
                if (tableName === 'rooms') return mockQuery(mockRoomsData);
                if (tableName === 'sessions') {
                    const query = mockQuery(null, { code: 'PGRST116' }); // No existing session
                    return { ...query, insert: mockInsert };
                }
                return mockQuery([]);
            });
        });
        when('the student clicks the "Join" button for the "Phishing 101" room', async () => {
            renderStudentView();
            await waitFor(() => screen.getByText("Phishing 101"));
            fireEvent.click(screen.getByRole('button', { name: /join/i }));
        });
        then('the user should be navigated to the room page for "Phishing 101"', async () => {
            await waitFor(() => {
                expect(location.pathname).toBe('/room/r-1');
            });
        });
    });

    // --- Test / harness room visibility (features/student_view.feature) ---
    // Parallel mock depth: StudentView.roomVisibility.test.tsx + behaviorTestRooms.test.ts

    test('Student does not see behavior-test rooms tagged with the marker', ({ given, and, when, then }) => {
        given('a user is authenticated', () => {});
        given('the user is logged in as a "Student"', () => {});
        and('an active teaching room titled "Phishing 101" exists', () => {
            mockRoomsData = [
                {
                    id: 'teach-1',
                    title: 'Phishing 101',
                    description: 'Normal class',
                    is_active: true,
                    tutor: { id: 'g', display_name: 'Grace' },
                },
            ];
        });
        and('an active room titled "Internal Eval Room" is tagged as a behavior-test room', () => {
            mockRoomsData = [
                ...mockRoomsData,
                {
                    id: 'test-1',
                    title: 'Internal Eval Room',
                    description: `harness\n\n${BEHAVIOR_TEST_ROOM_MARKER}`,
                    is_active: true,
                    tutor: { id: 'g', display_name: 'Grace' },
                },
            ];
        });
        when('the student is on the dashboard', () => {
            renderStudentView();
        });
        then('the student should see the room "Phishing 101" in the list', async () => {
            await waitFor(() => {
                expect(screen.getByText('Phishing 101')).toBeInTheDocument();
            });
        });
        and('the student should not see the room "Internal Eval Room" in the list', () => {
            expect(screen.queryByText('Internal Eval Room')).not.toBeInTheDocument();
        });
    });

    test('Student does not see Demo-titled test rooms', ({ given, and, when, then }) => {
        given('a user is authenticated', () => {});
        given('the user is logged in as a "Student"', () => {});
        and('an active teaching room titled "Phishing 101" exists', () => {
            mockRoomsData = [
                {
                    id: 'teach-1',
                    title: 'Phishing 101',
                    is_active: true,
                    tutor: { id: 'g', display_name: 'Grace' },
                },
            ];
        });
        and('an active room titled "Demo: Lock Icon Myth" exists', () => {
            mockRoomsData = [
                ...mockRoomsData,
                {
                    id: 'demo-1',
                    title: 'Demo: Lock Icon Myth',
                    description: 'practice',
                    is_active: true,
                    tutor: { id: 'g', display_name: 'Grace' },
                },
            ];
        });
        when('the student is on the dashboard', () => {
            renderStudentView();
        });
        then('the student should see the room "Phishing 101" in the list', async () => {
            await waitFor(() => {
                expect(screen.getByText('Phishing 101')).toBeInTheDocument();
            });
        });
        and('the student should not see the room "Demo: Lock Icon Myth" in the list', () => {
            expect(screen.queryByText('Demo: Lock Icon Myth')).not.toBeInTheDocument();
        });
    });

    test('Student does not see rooms owned by DemoTutor harness accounts', ({ given, and, when, then }) => {
        given('a user is authenticated', () => {});
        given('the user is logged in as a "Student"', () => {});
        and('an active teaching room titled "Phishing 101" exists with tutor "Grace"', () => {
            mockRoomsData = [
                {
                    id: 'teach-1',
                    title: 'Phishing 101',
                    is_active: true,
                    tutor: { id: 'g', display_name: 'Grace' },
                },
            ];
        });
        and('an active room titled "Account Security Alert Scam" is owned by tutor "DemoTutor_615166"', () => {
            mockRoomsData = [
                ...mockRoomsData,
                {
                    id: 'h1',
                    title: 'Account Security Alert Scam',
                    description: 'YOUR ACCOUNT IS AT RISK',
                    is_active: true,
                    tutor: { id: 'd1', display_name: 'DemoTutor_615166' },
                },
            ];
        });
        and('an active room titled "Nintendo Switch Deal Scam" is owned by tutor "DemoTutor_962226"', () => {
            mockRoomsData = [
                ...mockRoomsData,
                {
                    id: 'h2',
                    title: 'Nintendo Switch Deal Scam',
                    description: 'Get a BRAND new Nintendo Switch',
                    is_active: true,
                    tutor: { id: 'd2', display_name: 'DemoTutor_962226' },
                },
            ];
        });
        when('the student is on the dashboard', () => {
            renderStudentView();
        });
        then('the student should see the room "Phishing 101" in the list', async () => {
            await waitFor(() => {
                expect(screen.getByText('Phishing 101')).toBeInTheDocument();
            });
        });
        and('the student should not see the room "Nintendo Switch Deal Scam" in the list', () => {
            expect(screen.queryByText('Nintendo Switch Deal Scam')).not.toBeInTheDocument();
        });
        and('the student should not see tutor "DemoTutor_615166" on the dashboard', () => {
            expect(screen.queryByText('DemoTutor_615166')).not.toBeInTheDocument();
        });
        and('the student should not see tutor "DemoTutor_962226" on the dashboard', () => {
            expect(screen.queryByText('DemoTutor_962226')).not.toBeInTheDocument();
        });
    });

    test('Student still sees real classic teaching rooms from normal tutors', ({ given, and, when, then }) => {
        given('a user is authenticated', () => {});
        given('the user is logged in as a "Student"', () => {});
        and('an active room titled "Secure Email Basics" is owned by tutor "Adele"', () => {
            mockRoomsData = [
                {
                    id: 'real-1',
                    title: 'Secure Email Basics',
                    description: 'class period 4',
                    is_active: true,
                    tutor: { id: 'a', display_name: 'Adele' },
                },
            ];
        });
        when('the student is on the dashboard', () => {
            renderStudentView();
        });
        then('the student should see the room "Secure Email Basics" in the list', async () => {
            await waitFor(() => {
                expect(screen.getByText('Secure Email Basics')).toBeInTheDocument();
            });
        });
        and('the student should see tutor "Adele" on the dashboard', async () => {
            await waitFor(() => {
                expect(screen.getByText('Adele')).toBeInTheDocument();
            });
        });
    });

    test('Student sees empty list when only test or harness rooms are active', ({ given, and, when, then }) => {
        given('a user is authenticated', () => {});
        given('the user is logged in as a "Student"', () => {});
        and('the only active rooms are behavior-test or DemoTutor harness rooms', () => {
            mockRoomsData = [
                {
                    id: 'd1',
                    title: 'Demo: Pressure Words',
                    description: 'x',
                    is_active: true,
                    tutor: { id: 'd', display_name: 'DemoTutor_000001' },
                },
                {
                    id: 'm1',
                    title: 'Any',
                    description: BEHAVIOR_TEST_ROOM_MARKER,
                    is_active: true,
                    tutor: { id: 'g', display_name: 'Grace' },
                },
            ];
        });
        when('the student is on the dashboard', () => {
            renderStudentView();
        });
        then('the student should see the message "No rooms available"', async () => {
            await waitFor(() => {
                expect(screen.getByText('No rooms available')).toBeInTheDocument();
            });
        });
        and('the student should see the message "Please wait for a tutor to create a room."', async () => {
            await waitFor(() => {
                expect(
                    screen.getByText('Please wait for a tutor to create a room.')
                ).toBeInTheDocument();
            });
        });
    });
}); 
