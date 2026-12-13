import RoomLearningStatus from '../components/RoomLearningStatus';
import { useRoomLearningStatus } from '../hooks/useRoomLearningStatus';
import { isRoomObserver, clearRoomObserver } from '../utils/roomObserver';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useRoom } from '../contexts/RoomContext';
import RoomPost from '../components/RoomPost';
import PostComment from '../components/PostComment';
import CommentInput from '../components/CommentInput';
import AIAssistantSettings from '../components/AIAssistantSettings';
import StudentAIToneControl from '../components/StudentAIToneControl';
import AISuggestionBox, { ParameterOverrides } from '../components/AISuggestionBox';
import AssessmentDraftEditor from '../components/AssessmentDraftEditor';
import { classifyAssessmentFailure as classifyReviewFailure } from '../contexts/transferAssessmentUiAdapter';
import ChecklistPanel from '../components/ChecklistPanel';
import { supabase } from '../services/supabase';
import { useRealtimeInvalidation } from '../hooks/useRealtimeInvalidation';
import { boundedRead } from '../hooks/boundedRead';
import { transferAssessmentService } from '../services/transferAssessmentService';
import { readRoomLearnerIds } from '../services/roomSeatService';
import { Download, Settings, ArrowLeft, Trash2, CheckSquare } from 'lucide-react';
import { getConfigurationPreset } from '../services/prompts/parameterConfig';
import { getRatingLabel } from '../components/feedbackRatingLabels';
import { isTutorRoleLocked } from '../utils/studentAITone';
import '../components/RoomPagePost.css';
import type { AssessmentOptionId } from '../types/assessment';
import type { AssessmentAnswerAttempt } from '../components/PublicAssessmentQuestion';
import PublicAssessmentQuestion from '../components/PublicAssessmentQuestion';
import type { Message } from '../types';
import { resolveMessagePresentation } from '../utils/messagePresentation';
import { applyReplyMention, buildReplyMention, isReplyMentionOnly, removeReplyMention } from '../utils/replyMention';
import { newRequestId } from '../utils/requestId';
import { findOpenLearnerAssessments, learnerVisibleMessages, readAnswerLifecycle, readAssessmentId, readPublicQuestion } from '../contexts/transferAssessmentUiAdapter';
import { roomAssessmentTiming } from '../contexts/assessmentCondition';

const COMPARISON_PAIR_LABELS = {
    lock_icon: 'Lock Icon Myth',
    click_impulse: 'Click Impulse',
    personal_story: 'Personal Story'
} as const;

export const findFirstPersistedStudentId = (roomMessages: Message[]): string | null => {
    const firstStudentMessage = roomMessages
        .filter(message => message.user_role === 'student'
            && !message.id.startsWith('prepop-')
            && !message.id.startsWith('temp-'))
        .sort((left, right) => new Date(left.created_at).getTime() - new Date(right.created_at).getTime())[0];
    return firstStudentMessage?.user_id || null;
};

export const resolveTransferLearnerId = (
    sessionStudentIds: Array<string | null | undefined>,
    fallbackStudentId: string | null,
): string | null => {
    const learnerIds = Array.from(new Set(sessionStudentIds.filter((id): id is string => Boolean(id))));
    return learnerIds.length === 1 ? learnerIds[0] : learnerIds.length === 0 ? fallbackStudentId : null;
};

const RoomPagePost: React.FC = () => {
    const { roomId } = useParams<{ roomId: string }>();
    const navigate = useNavigate();
    const visitKey = useRef<string | null>(null);
    if (visitKey.current === null) visitKey.current = newRequestId('visit');
    const { user, loading: authLoading } = useAuth();
    const {
        currentRoom,
        messages,
        participants,
        loading,
        typingUsers,
        joinRoom,
        leaveRoom,
        sendMessage,
        generateAIResponse,
        regenerateAIResponse,
        startTyping,
        stopTyping,
        aiConfig,
        loadingAI,
        learningProgressError,
        downloadChatHistory,
        clearChatHistory,
        aiSuggestion,
        transferDraft,
        confirmTransferDraft,
        finalGuardMode,
        finalCharacter,
        updateFinalCharacter,
        updateFinalGuardMode,
        setGuardMode,
        clearAISuggestion,
        recordAIFeedback,
        currentSuggestionContext,
        submitMessageFeedback,
        messageFeedbackStats
    } = useRoom();

    const [messageText, setMessageText] = useState('');
    const [showAISettings, setShowAISettings] = useState(false);
    const [sendingMessage, setSendingMessage] = useState(false);
    const [showDownloadModal, setShowDownloadModal] = useState(false);
    const [showClearChatModal, setShowClearChatModal] = useState(false);
    const [clearingChat, setClearingChat] = useState(false);
    const [showChecklist, setShowChecklist] = useState(false);
    const [replyingTo, setReplyingTo] = useState<{ id: string; authorName: string } | null>(null);
    // The "@name " prefix Reply inserted, kept in a ref so quick successive actions see the latest value.
    const insertedMentionRef = useRef<string | null>(null);
    const replyMentionOnly = replyingTo !== null && isReplyMentionOnly(messageText, buildReplyMention(replyingTo.authorName));
    const isGuardComposer = user?.current_role === 'tutor' && currentRoom?.guard_mode === true;
    const composerIdentity = isGuardComposer
        ? { displayName: 'Security Supervisor', avatarUrl: null, isGuard: true }
        : undefined;
    const [ratingReminder, setRatingReminder] = useState<{ id: string; content: string } | null>(null);
    const [ratingFeedbackType, setRatingFeedbackType] = useState<'like' | 'dislike' | null>(null);
    const [ratingValue, setRatingValue] = useState(0);
    const [ratingHoveredValue, setRatingHoveredValue] = useState(0);
    const [submittingRequiredRating, setSubmittingRequiredRating] = useState(false);
    const [completedRatingMessageId, setCompletedRatingMessageId] = useState<string | null>(null);
    const sendCurrentPostRef = useRef<((ratedMessageId: string) => Promise<void>) | null>(null);
    const roomSessionRef = useRef<object | null>(null);

    useEffect(() => {
        roomSessionRef.current = {};
        setRatingReminder(null);
        setRatingFeedbackType(null);
        setRatingValue(0);
        setRatingHoveredValue(0);
        setSubmittingRequiredRating(false);
        setCompletedRatingMessageId(null);
        return () => { roomSessionRef.current = null; };
    }, [roomId]);
    const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
    const [roomPassword, setRoomPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [joinError, setJoinError] = useState('');
    const [roomObserver, setRoomObserver] = useState(false);
    // A student's place in this room, resolved from the room's records when the page opens.
    const [studentSeat, setStudentSeat] = useState<'pending' | 'learner' | 'observer' | 'open' | 'unknown' | 'taken'>('pending');
    const [joiningSeat, setJoiningSeat] = useState(false);
    const [seatError, setSeatError] = useState('');

    useEffect(() => {
        if (!roomId || typeof window === 'undefined') return;
        if (isRoomObserver(roomId)) {
            setRoomObserver(true);
            clearRoomObserver(roomId);
        }
    }, [roomId]);
    
    // Scroll and notification state
    const [showNewMessageIndicator, setShowNewMessageIndicator] = useState(false);
    // Local status for the transfer turn: preparing, or the named reason a preparation was refused.
    const [transferTurnStatus, setTransferTurnStatus] = useState<{ status: string; message: string } | null>(null);
    const [waitingForTargets, setWaitingForTargets] = useState(false);
    const [newMessageCount, setNewMessageCount] = useState(0);
    const [userHasScrolledUp, setUserHasScrolledUp] = useState(false);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const previousMessageCountRef = useRef(messages.length);
    
    // Room engagement state (for future implementation)
    const [roomEngagement, setRoomEngagement] = useState({
        isLiked: false,
        isBookmarked: false,
        isFlagged: false,
        likeCount: 0,
        bookmarkCount: 0,
        shareCount: 0
    });

    // Message engagement state (for future implementation)
    const [messageEngagements, setMessageEngagements] = useState<Record<string, {
        likeCount: number;
        dislikeCount: number;
        userLiked: boolean;
        userDisliked: boolean;
    }>>({});

    const isLearner = user?.current_role === 'student' && !roomObserver;
    const assessmentTiming = currentRoom ? roomAssessmentTiming(currentRoom) : null;
    const visibleMessages = isLearner && assessmentTiming ? learnerVisibleMessages(messages, user.id, assessmentTiming) : messages;
    const openAssessments = isLearner ? findOpenLearnerAssessments(messages, user.id) : [];
    const inlineAnswerRequired = assessmentTiming === 'in_dialogue' && openAssessments.length > 0;
    const [exitQuestionIds, setExitQuestionIds] = useState<string[] | null>(null);
    const [exitQuestionIndex, setExitQuestionIndex] = useState(0);
    const [exitError, setExitError] = useState<string | null>(null);
    const pendingExit = useRef<() => void>(() => navigate('/'));
    const historyGuardActive = useRef(false);
    const completingExit = useRef(false);
    const openAssessmentsRef = useRef(openAssessments);
    openAssessmentsRef.current = openAssessments;
    const requestExit = useCallback((action: () => void) => {
        if (assessmentTiming !== 'exit' || !openAssessmentsRef.current.length) { action(); return; }
        pendingExit.current = action;
        setExitQuestionIds(openAssessmentsRef.current.map(message => message.id));
        setExitQuestionIndex(0);
        setExitError(null);
    }, [assessmentTiming]);
    const hasExitQuestions = assessmentTiming === 'exit' && (openAssessments.length > 0 || exitQuestionIds !== null);
    useEffect(() => {
        if (!hasExitQuestions) {
            if (historyGuardActive.current && !completingExit.current) {
                historyGuardActive.current = false;
                window.history.back();
            }
            return;
        }
        const roomUrl = window.location.href;
        window.history.pushState(window.history.state, '', roomUrl);
        historyGuardActive.current = true;
        const blockBack = (event: PopStateEvent) => {
            event.stopImmediatePropagation();
            window.history.pushState(window.history.state, '', roomUrl);
            requestExit(() => window.history.go(-2));
        };
        const blockUnload = (event: BeforeUnloadEvent) => {
            if (!openAssessmentsRef.current.length) return;
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('popstate', blockBack, true);
        window.addEventListener('beforeunload', blockUnload);
        return () => {
            window.removeEventListener('popstate', blockBack, true);
            window.removeEventListener('beforeunload', blockUnload);
        };
    }, [hasExitQuestions, requestExit]);
    const assessmentAttempts = new Map<string, AssessmentAnswerAttempt[]>();
    const embeddedAnswerIds = new Set<string>();
    if (user?.current_role === 'student') {
        const questions = new Map(messages
            .filter(message => readPublicQuestion(message)?.studentId === user.id)
            .map(message => [message.id, readPublicQuestion(message)!]));
        messages.forEach(message => {
            const question = message.parent_message_id && questions.get(message.parent_message_id);
            const lifecycle = readAnswerLifecycle(message);
            if (!question || message.user_role !== 'student' || message.user_id !== user.id
                || (lifecycle ? lifecycle.assessmentId !== question.id : readAssessmentId(message) !== question.id)) return;

            const attempts = assessmentAttempts.get(message.parent_message_id!) || [];
            attempts.push({ messageId: message.id, lifecycle });
            assessmentAttempts.set(message.parent_message_id!, attempts);
            embeddedAnswerIds.add(message.id);
        });
    }
    const discussionMessages = visibleMessages.filter(message => !embeddedAnswerIds.has(message.id));
    const exitMessage = exitQuestionIds ? messages.find(message => message.id === exitQuestionIds[exitQuestionIndex]) : null;
    const exitQuestion = readPublicQuestion(exitMessage);
    const exitQuestionOpen = Boolean(exitMessage && openAssessments.some(message => message.id === exitMessage.id));
    const exitResults = exitMessage ? messages.filter(message =>
        message.assessment_event?.question_message_id === exitMessage.id) : [];
    const advanceExit = () => {
        if (exitQuestionOpen) return;
        if (exitQuestionIds && exitQuestionIndex < exitQuestionIds.length - 1) {
            setExitQuestionIndex(index => index + 1);
        } else if (openAssessments.length) {
            setExitQuestionIds(openAssessments.map(message => message.id));
            setExitQuestionIndex(0);
        } else {
            completingExit.current = true;
            setExitQuestionIds(null);
            pendingExit.current();
        }
    };
    // Enter after the stored identity has been restored so saved learner results can be replayed.
    // Runs once per page open. It does not follow identity changes: a change made in another tab signs
    // this tab out and leaves the page (AuthContext), so it can never join as another user.
    useEffect(() => {
        if (roomId && !authLoading) {
            attemptJoinRoom();
        }

        // Cleanup: leave room on unmount
        return () => {
            leaveRoom();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [roomId, leaveRoom, authLoading]);

    // Scroll functions (defined before useEffect that uses them)
    const scrollToBottom = useCallback((smooth: boolean = true) => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ 
                behavior: smooth ? 'smooth' : 'auto',
                block: 'end'
            });
        }
    }, []);

    const handleScroll = useCallback(() => {
        if (!messagesContainerRef.current) return;
        
        const container = messagesContainerRef.current;
        const scrollTop = container.scrollTop;
        const scrollHeight = container.scrollHeight;
        const clientHeight = container.clientHeight;
        
        // Check if user has scrolled away from bottom (with 50px tolerance)
        const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
        setUserHasScrolledUp(!isAtBottom);
        
        // Hide new message indicator if user scrolls to bottom
        if (isAtBottom) {
            setShowNewMessageIndicator(false);
            setNewMessageCount(0);
        }
    }, []);

    const handleNewMessageClick = useCallback(() => {
        scrollToBottom();
        setShowNewMessageIndicator(false);
        setNewMessageCount(0);
    }, [scrollToBottom]);

    // Handle automatic scrolling and new message notifications
    useEffect(() => {
        const currentMessageCount = visibleMessages.length;
        const previousMessageCount = previousMessageCountRef.current;
        
        // Update ref with current count
        previousMessageCountRef.current = currentMessageCount;
        
        // If there are new messages
        if (currentMessageCount > previousMessageCount && previousMessageCount > 0) {
            const newMessagesAdded = currentMessageCount - previousMessageCount;
            
            if (!userHasScrolledUp) {
                // User is at bottom, auto-scroll to new messages
                setTimeout(() => scrollToBottom(), 100);
            } else {
                // User has scrolled up, show notification
                setNewMessageCount(prev => prev + newMessagesAdded);
                setShowNewMessageIndicator(true);
            }
        }
        
        // Auto-scroll on first load
        if (currentMessageCount > 0 && previousMessageCount === 0) {
            setTimeout(() => scrollToBottom(false), 100);
        }
    }, [visibleMessages.length, userHasScrolledUp, scrollToBottom]);

    /** Enters the trusted room as the seated learner; this page's visit key records one visit (FR-40). */
    const enterAsLearner = async (): Promise<void> => {
        const result = await transferAssessmentService.joinRoom(roomId!, visitKey.current!);
        if (result.room_role === 'observer') {
            setRoomObserver(true);
            setStudentSeat(result.learner_id && result.learner_id !== user?.id ? 'taken' : 'observer');
        } else {
            setRoomObserver(false);
            setStudentSeat('learner');
        }
    };

    // FR-12: opening the page, including by a direct link, never claims the learner seat. The student's role
    // comes from the room's records (AD-8): the seated learner enters as learner (recording this visit); anyone
    // else reads only. An empty seat is offered through an explicit Join, the same action as the room list's.
    const resolveStudentSeat = async (studentId: string, seatRead: Promise<string[]>): Promise<void> => {
        let learnerIds: string[];
        try {
            learnerIds = await seatRead;
        } catch (error) {
            console.warn('Unable to read the room learner; entering read-only:', error);
            setRoomObserver(true);
            setStudentSeat('unknown');
            return;
        }
        if (learnerIds.includes(studentId)) {
            // The records already seat this student; the trusted join confirms it and records this visit.
            setStudentSeat('learner');
            try {
                await enterAsLearner();
            } catch (error) {
                console.warn('Trusted learner entry unavailable; the visit was not recorded:', error);
            }
            return;
        }
        setRoomObserver(true);
        setStudentSeat(learnerIds.length ? 'observer' : 'open');
    };

    const handleJoinAsLearner = async () => {
        setSeatError('');
        setJoiningSeat(true);
        try {
            await enterAsLearner();
        } catch (error) {
            console.error('Failed to join as learner:', error);
            setSeatError('Could not join as learner. Please try again.');
        } finally {
            setJoiningSeat(false);
        }
    };

    const attemptJoinRoom = async (password?: string): Promise<boolean> => {
        try {
            setJoinError('');
            setPasswordError('');
            // Read the seat while the room loads, so the role is known by the time the room is shown.
            const seatRead = user?.current_role === 'student' ? readRoomLearnerIds(roomId!) : null;
            seatRead?.catch(() => undefined);
            await joinRoom(roomId!, password);
            if (user?.current_role === 'student' && seatRead) await resolveStudentSeat(user.id, seatRead);
            return true;
        } catch (error: any) {
            console.error('Failed to join room:', error);
            if (error.message.includes('password protected')) {
                setShowPasswordPrompt(true);
                setJoinError('This room is password protected. Please enter the password.');
            } else if (error.message.includes('Incorrect password')) {
                setPasswordError('Incorrect password. Please try again.');
                setRoomPassword('');
                setShowPasswordPrompt(true); // Keep the prompt open for retry
            } else {
                setJoinError(error.message || 'Failed to join room');
            }
            return false;
        }
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!roomPassword.trim()) {
            setPasswordError('Please enter a password');
            return;
        }
        const joined = await attemptJoinRoom(roomPassword);
        if (joined) {
            setShowPasswordPrompt(false);
            setRoomPassword('');
        }
    };

    // Find tutor from participants
    const tutor = participants?.find(p => p.current_role === 'tutor') || null;

    const getUnratedResponse = (ratedMessageId?: string) => {
        if (user?.current_role !== 'student') return null;

        const latest = [...visibleMessages]
            .reverse()
            .find(message => (message.is_ai_generated || message.user_role === 'tutor')
                && !message.assessment_event
                && !readPublicQuestion(message)
                && !message.id.startsWith('prepop-'));

        if (!latest) return null;

        if (ratedMessageId === latest.id || completedRatingMessageId === latest.id || messageFeedbackStats[latest.id]?.user_feedback) return null;
        return latest;
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();

        if (ratingReminder || submittingRequiredRating) return;
        await sendCurrentPost();
    };

    const sendCurrentPost = async (ratedMessageId?: string) => {
        if (!messageText.trim() || sendingMessage || inlineAnswerRequired) return;
        // A bare reply mention has no content of its own.
        if (replyMentionOnly) return;

        const unratedResponse = getUnratedResponse(ratedMessageId);
        if (unratedResponse) {
            setRatingReminder(current => current?.id === unratedResponse.id
                ? current
                : { id: unratedResponse.id, content: unratedResponse.content });
            return;
        }

        setSendingMessage(true);
        stopTyping(); // Stop typing when message is sent
        
        try {
            await sendMessage(messageText.trim(), {
                replyToMessageId: replyingTo?.id,
            });
            setMessageText('');
            insertedMentionRef.current = null;
            setReplyingTo(null); // Clear reply state
        } catch (error) {
            console.error('Failed to send message:', error);
            alert('Failed to send message. Please try again.');
        } finally {
            setSendingMessage(false);
        }
    };

    // Resume with the latest room gates and draft after asynchronous rating persistence.
    sendCurrentPostRef.current = sendCurrentPost;

    const handleRequiredRatingSubmit = async () => {
        if (!ratingReminder || !ratingFeedbackType || ratingValue === 0 || submittingRequiredRating) return;

        const roomSession = roomSessionRef.current;
        setSubmittingRequiredRating(true);
        try {
            await submitMessageFeedback(ratingReminder.id, ratingFeedbackType, ratingValue);
            if (!roomSession || roomSessionRef.current !== roomSession) return;
            setCompletedRatingMessageId(ratingReminder.id);
            setRatingReminder(null);
            setRatingFeedbackType(null);
            setRatingValue(0);
            setRatingHoveredValue(0);
            await sendCurrentPostRef.current?.(ratingReminder.id);
        } catch (error) {
            if (!roomSession || roomSessionRef.current !== roomSession) return;
            console.error('Failed to submit required response rating:', error);
            alert('Failed to save your rating. Please try again.');
        } finally {
            if (roomSessionRef.current === roomSession) setSubmittingRequiredRating(false);
        }
    };

    const handleInputChange = (value: string) => {
        setMessageText(value);
        
        // Start typing indicator when user starts typing
        if (value.length > 0 && !sendingMessage) {
            startTyping();
        } else if (value.length === 0) {
            stopTyping();
        }
    };

    const catchUpRoom = async (reason: 'stale' | 'retryable' = 'retryable') => {
        if (!roomId) return;

        setTransferTurnStatus({
            status: 'catching-up',
            message: reason === 'stale'
                ? 'A transfer turn changed in another tab. Refreshing saved room state…'
                : 'Refreshing saved room state…'
        });
        try {
            await joinRoom(roomId);
            setTransferTurnStatus({
                status: reason === 'stale' ? 'stale' : 'caught-up',
                message: reason === 'stale'
                    ? 'The room has been refreshed after a transfer conflict. Review the saved conversation before preparing again.'
                    : 'Saved room state refreshed.'
            });
        } catch (error) {
            const detail = error instanceof Error ? error.message : 'The room could not be refreshed.';
            setTransferTurnStatus({
                status: 'retryable',
                message: `Saved room state could not be refreshed. ${detail}`
            });
        }
    };

    const handleAISuggestionRequest = async (request: () => Promise<void>) => {
        setTransferTurnStatus(null);
        try {
            await request();
        } catch (error) {
            console.error('Failed to generate AI response:', error);
            // A refused preparation is a named state on the page, not only a transient alert:
            // the capability can be unavailable, the payload invalid, or the learner superseded.
            const classified = classifyReviewFailure(error);
            if (classified.status === 'superseded') {
                await catchUpRoom('stale');
            } else {
                setTransferTurnStatus(classified);
            }
            alert(classified.message);
        }
    };

    const handleGenerateAIResponse = async (parentMessageId?: string) => {
        await handleAISuggestionRequest(() => generateAIResponse());
    };

    const handleRegenerateAIResponse = async (parameters: ParameterOverrides) => {
        await handleAISuggestionRequest(() => regenerateAIResponse(parameters));
    };

    // Room engagement handlers (for future implementation)
    const handleRoomLike = () => {
        setRoomEngagement(prev => ({
            ...prev,
            isLiked: !prev.isLiked,
            likeCount: prev.isLiked ? prev.likeCount - 1 : prev.likeCount + 1
        }));
        // TODO: Send to backend
    };

    const handleRoomShare = async () => {
        if (navigator.share && roomId) {
            try {
                await navigator.share({
                    title: currentRoom?.title || 'Learning Session',
                    text: currentRoom?.description || 'Join this learning session',
                    url: window.location.href
                });
            } catch (error) {
                // Fallback to clipboard
                navigator.clipboard.writeText(window.location.href);
                alert('Room link copied to clipboard!');
            }
        } else {
            // Fallback to clipboard
            navigator.clipboard.writeText(window.location.href);
            alert('Room link copied to clipboard!');
        }
    };

    const handleRoomBookmark = () => {
        setRoomEngagement(prev => ({
            ...prev,
            isBookmarked: !prev.isBookmarked,
            bookmarkCount: prev.isBookmarked ? prev.bookmarkCount - 1 : prev.bookmarkCount + 1
        }));
        // TODO: Send to backend
    };

    // Message engagement handlers (for future implementation)
    const handleMessageLike = (messageId: string, isLike: boolean) => {
        setMessageEngagements(prev => {
            const current = prev[messageId] || { likeCount: 0, dislikeCount: 0, userLiked: false, userDisliked: false };
            
            if (isLike) {
                return {
                    ...prev,
                    [messageId]: {
                        ...current,
                        userLiked: !current.userLiked,
                        userDisliked: false,
                        likeCount: current.userLiked ? current.likeCount - 1 : current.likeCount + 1,
                        dislikeCount: current.userDisliked ? current.dislikeCount - 1 : current.dislikeCount
                    }
                };
            } else {
                return {
                    ...prev,
                    [messageId]: {
                        ...current,
                        userDisliked: !current.userDisliked,
                        userLiked: false,
                        dislikeCount: current.userDisliked ? current.dislikeCount - 1 : current.dislikeCount + 1,
                        likeCount: current.userLiked ? current.likeCount - 1 : current.likeCount
                    }
                };
            }
        });
        // TODO: Send to backend
    };

    const handleMessageReply = (messageId: string) => {
        if (inlineAnswerRequired) return;
        const message = messages.find(m => m.id === messageId);
        if (message) {
            // Use the name participants see on the comment (persona, Guard or account name).
            const authorName = resolveMessagePresentation(message, user?.current_role).displayName;
            const applied = applyReplyMention(messageText, buildReplyMention(authorName), insertedMentionRef.current);
            insertedMentionRef.current = applied.inserted;
            setMessageText(applied.text);
            setReplyingTo({ id: messageId, authorName });
        }
    };

    const handleCancelReply = useCallback(() => {
        const inserted = insertedMentionRef.current;
        insertedMentionRef.current = null;
        setMessageText(current => removeReplyMention(current, inserted));
        setReplyingTo(null);
    }, []);

    // A reply target belongs to one room; drop it and its mention when the room changes.
    useEffect(() => handleCancelReply, [roomId, handleCancelReply]);

    const handleAssessmentSubmit = async (
        messageId: string,
        assessmentId: string,
        selectedOptionIds: AssessmentOptionId[]
    ) => {
        await sendMessage(selectedOptionIds.join(','), {
            replyToMessageId: messageId,
            assessmentId,
            selectedOptionIds,
        });
    };

    const handleCopyAISuggestion = async (suggestion: string) => {
        setMessageText(suggestion);
        // A reviewed suggestion is threaded to the message it was generated for, so drop the reply target.
        insertedMentionRef.current = null;
        setReplyingTo(null);
        // Don't clear or record yet - wait for actual send
    };

    const handleRejectAISuggestion = async () => {
        setTransferTurnStatus(null);
        try {
            await recordAIFeedback('rejected');
            clearAISuggestion();
        } catch (error) {
            console.error('Failed to reject AI suggestion:', error);
            setTransferTurnStatus({
                status: 'feedback-error',
                message: 'Could not save the rejection. Your draft has been kept. Try Reject or Dismiss again.',
            });
        }
    };

    const handleClearChatHistory = async () => {
        if (!canUseAI) return;
        
        setClearingChat(true);
        try {
            // First, automatically download a JSON backup of the chat history
            console.log('📁 Creating backup before clearing chat history...');
            await downloadChatHistory('json');
            
            // Small delay to ensure download has started
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Then proceed with clearing the chat history
            console.log('🗑️ Proceeding to clear chat history...');
            await clearChatHistory();
            setShowClearChatModal(false);
        } catch (error) {
            console.error('Failed to clear chat history:', error);
            
            // If the error is from downloading, ask user if they want to proceed anyway
            if (error instanceof Error && error.message.includes('download')) {
                const userConfirms = window.confirm(
                    'Failed to create backup download. Do you still want to clear the chat history? This action cannot be undone.'
                );
                if (userConfirms) {
                    try {
                        await clearChatHistory();
                        setShowClearChatModal(false);
                    } catch (clearError) {
                        console.error('Failed to clear chat history after backup failure:', clearError);
                        alert('Failed to clear chat history. Please try again.');
                    }
                }
            } else {
                alert('Failed to clear chat history. Please try again.');
            }
        } finally {
            setClearingChat(false);
        }
    };

    const canSendMessages = user && user.current_role !== 'observer' && !roomObserver;
    const ownsRoom = user?.current_role === 'tutor' && currentRoom?.tutor_id === user.id
        && currentRoom.id === roomId && !roomObserver;
    const learnerStatus = useRoomLearningStatus(ownsRoom && roomId ? [roomId] : [], ownsRoom ? user.id : undefined);
    const canOfferSeat = user?.current_role === 'student' && currentRoom?.tutor_id !== user.id
        && (studentSeat === 'open' || studentSeat === 'unknown');
    const canUseAI = Boolean(user && user.current_role === 'tutor' && currentRoom);
    const isAIEnabled = Boolean(currentRoom?.ai_assistant_enabled);
    const firstPersistedStudentId = findFirstPersistedStudentId(messages.filter(message => message.room_id === currentRoom?.id));
    const canViewLearningProgress = Boolean(currentRoom && currentRoom.id === roomId && !roomObserver && (
        (user?.current_role === 'tutor' && user.id === currentRoom.tutor_id) || user?.current_role === 'student'
    ));
    const learnerLookupScope = JSON.stringify([roomId, currentRoom?.id, user?.id, user?.current_role, roomObserver]);
    const activeLearnerLookup = useRef(learnerLookupScope);
    activeLearnerLookup.current = learnerLookupScope;
    const fallbackLearner = useRef(firstPersistedStudentId);
    fallbackLearner.current = firstPersistedStudentId;
    const membershipRead = useRef<{ scope: string; pending: boolean; promise: Promise<void>; controller: AbortController } | null>(null);
    const [membership, setMembership] = useState<{ scope: string; studentId: string | null; error: string | null }>({
        scope: learnerLookupScope, studentId: null, error: null,
    });
    const transferStudentId = membership.scope === learnerLookupScope ? membership.studentId : null;
    const learnerLookupError = membership.scope === learnerLookupScope ? membership.error : null;
    useEffect(() => {
        setMembership({ scope: learnerLookupScope, studentId: null, error: null });
        setWaitingForTargets(false);
        return () => {
            membershipRead.current?.controller.abort();
            membershipRead.current = null;
        };
    }, [learnerLookupScope]);
    const loadLearner = useCallback(async () => {
        if (!currentRoom?.id || user?.current_role !== 'tutor' || !canViewLearningProgress) return;
        const running = membershipRead.current;
        if (running?.scope === learnerLookupScope) {
            running.pending = true;
            return running.promise;
        }
        const request = { scope: learnerLookupScope, pending: false, promise: Promise.resolve(), controller: new AbortController() };
        membershipRead.current = request;
        const current = () => activeLearnerLookup.current === learnerLookupScope && membershipRead.current === request;
        request.promise = (async () => {
            do {
                request.pending = false;
                try {
                    const { data, error } = await boundedRead(supabase.from('sessions')
                        .select('student_id').eq('room_id', currentRoom.id).eq('status', 'active').not('student_id', 'is', null),
                    request.controller.signal);
                    if (!current()) return;
                    if (error) throw error;
                    setMembership({ scope: learnerLookupScope, error: null, studentId: resolveTransferLearnerId(
                        (data || []).map(session => session.student_id), fallbackLearner.current,
                    ) });
                } catch {
                    if (current()) setMembership(previous => ({
                        scope: learnerLookupScope,
                        studentId: previous.scope === learnerLookupScope ? previous.studentId : null,
                        error: 'Learner membership could not be refreshed. Retry to check for a learner.',
                    }));
                }
            } while (current() && request.pending);
        })();
        try { await request.promise; }
        finally { if (current()) membershipRead.current = null; }
    }, [currentRoom?.id, user?.current_role,
        canViewLearningProgress, learnerLookupScope]);
    const membershipError = useRealtimeInvalidation(learnerLookupScope,
        currentRoom?.id && user?.current_role === 'tutor' && canViewLearningProgress
            ? [{ table: 'sessions', filter: `room_id=eq.${currentRoom.id}` }] : [], loadLearner);
    useEffect(() => { void loadLearner(); }, [loadLearner, firstPersistedStudentId]);

    const handleToggleGuardMode = async () => {
        if (!currentRoom) return;

        const nextMode = !currentRoom.guard_mode;
        if (!window.confirm(`${nextMode ? 'Activate' : 'Deactivate'} Guard Mode?`)) {
            return;
        }

        try {
            await setGuardMode(nextMode);
        } catch (error) {
            alert(error instanceof Error ? error.message : 'Failed to change Guard Mode');
        }
    };

    const handleToggleSuggestionMode = () => {
        updateFinalGuardMode(!finalGuardMode);
    };


    // Show password prompt if needed
    if (showPasswordPrompt) {
        return (
            <div className="room-post-layout">
                <div className="room-post-container">
                    <div className="card">
                        <div className="modal-content" style={{ maxWidth: '400px', margin: '2rem auto' }}>
                            <h2 style={{ marginBottom: '1rem', color: '#333' }}>🔒 Password Required</h2>
                            <p style={{ marginBottom: '1rem', color: '#666' }}>
                                This room is password protected. Please enter the password to continue.
                            </p>
                            
                            {joinError && (
                                <div className="error-banner" style={{ marginBottom: '1rem' }}>
                                    {joinError}
                                </div>
                            )}
                            
                            <form onSubmit={handlePasswordSubmit}>
                                <div className="form-group">
                                    <label htmlFor="room-password" className="enhanced-label">
                                        Room Password
                                    </label>
                                    <input
                                        id="room-password"
                                        type="password"
                                        className="enhanced-input"
                                        placeholder="Enter password"
                                        value={roomPassword}
                                        onChange={(e) => setRoomPassword(e.target.value)}
                                        autoFocus
                                    />
                                    {passwordError && (
                                        <div style={{ color: '#dc3545', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                                            {passwordError}
                                        </div>
                                    )}
                                </div>
                                
                                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                    <Link to="/" className="enhanced-button secondary">
                                        Cancel
                                    </Link>
                                    <button type="submit" className="enhanced-button primary">
                                        Join Room
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="room-post-layout">
                <div className="room-post-container">
                    {transferTurnStatus?.status === 'catching-up' ? (
                        <p role="status" data-transfer-status="catching-up" className="transfer-turn-status">
                            {transferTurnStatus.message}
                        </p>
                    ) : (
                        <div className="loading">Loading room...</div>
                    )}
                </div>
            </div>
        );
    }

    if (!currentRoom) {
        return (
            <div className="room-post-layout">
                <div className="room-post-container">
                    <div className="card">
                        <h1>Room not found</h1>
                        <p>The room you're looking for doesn't exist or is no longer active.</p>
                        {joinError && (
                            <div className="error-banner" style={{ marginBottom: '1rem' }}>
                                {joinError}
                            </div>
                        )}
                        <Link to="/" className="btn btn-primary">Back to Home</Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`room-post-layout${canViewLearningProgress && showChecklist ? ' room-post-layout-with-checklist' : ''}`}>
            {assessmentTiming === 'exit' && exitQuestionIds && (
                <div className="modal-overlay">
                    <section className="modal-content exit-assessment-dialog" role="dialog" aria-modal="true" aria-labelledby="exit-assessment-title">
                        <h2 id="exit-assessment-title">Before you leave</h2>
                        <p>Question {exitQuestionIndex + 1} of {exitQuestionIds.length}</p>
                        {exitQuestion && exitMessage && (
                            <PublicAssessmentQuestion
                                key={exitMessage.id}
                                question={exitQuestion}
                                answerLifecycle={readAnswerLifecycle(exitMessage)}
                                attempts={assessmentAttempts.get(exitMessage.id)}
                                canAnswer={exitQuestionOpen}
                                onSubmit={async selectedOptionIds => {
                                    setExitError(null);
                                    try {
                                        await handleAssessmentSubmit(exitMessage.id, exitQuestion.id, selectedOptionIds);
                                    } catch (error) {
                                        setExitError('Your answer could not be submitted. Please try again.');
                                    }
                                }}
                            />
                        )}
                        {exitResults.map(result => <p key={result.id} role="status">{result.content}</p>)}
                        {exitQuestionOpen && currentRoom.guard_mode && (
                            <p role="status">Waiting for your tutor to turn Guard off.</p>
                        )}
                        {exitError && <p role="alert">{exitError}</p>}
                        <button type="button" disabled={exitQuestionOpen} onClick={advanceExit}>
                            {exitQuestionIndex < exitQuestionIds.length - 1 || openAssessments.length ? 'Next' : 'Leave'}
                        </button>
                    </section>
                </div>
            )}
            {/* Navigation Header */}
            <div className="room-post-nav">
                <div className="room-post-nav-content">
                    <Link to="/" className="room-post-nav-back" onClick={event => {
                        if (assessmentTiming === 'exit' && openAssessments.length) {
                            event.preventDefault();
                            requestExit(() => navigate('/', { replace: true }));
                        }
                    }}>
                        <ArrowLeft size={20} />
                        <span>Back to Dashboard</span>
                    </Link>
                    
                    <div className="room-post-nav-actions">
                        {/* Room supervision and learning progress controls */}
                        {user?.current_role === 'tutor' && canUseAI && (
                            <button
                                onClick={handleToggleGuardMode}
                                className="btn btn-secondary btn-small"
                                title="Manually change Guard Mode"
                            >
                                {currentRoom.guard_mode === true ? 'Deactivate Guard' : 'Activate Guard'}
                            </button>
                        )}
                        {canViewLearningProgress && (
                            <button
                                onClick={() => setShowChecklist(true)}
                                className="btn btn-secondary btn-small"
                                title="Learning Progress Checklist"
                            >
                                <CheckSquare size={16} />
                            </button>
                        )}
                        {/* AI Settings Button - Only for tutors */}
                        {user?.current_role === 'tutor' && canUseAI && currentRoom.practice_type !== 'cyberbullying' && (
                            <button
                                onClick={() => setShowAISettings(true)}
                                className="btn btn-secondary btn-small"
                                title="AI Assistant Settings"
                            >
                                <Settings size={16} />
                            </button>
                        )}
                        <button
                            onClick={() => setShowDownloadModal(true)}
                            className="btn btn-secondary btn-small"
                            title="Download Chat History"
                        >
                            <Download size={16} />
                        </button>
                        {/* Clear Chat Button - Only for tutors */}
                        {user?.current_role === 'tutor' && canUseAI && currentRoom.practice_type !== 'cyberbullying' && (
                            <button
                                onClick={() => setShowClearChatModal(true)}
                                className="btn btn-secondary btn-small"
                                title="Clear Chat History"
                            >
                                <Trash2 size={16} />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="room-post-container">
                {ownsRoom && <RoomLearningStatus status={learnerStatus.statuses[roomId || '']} error={learnerStatus.error} />}
                {/* Main Room Post */}
                <RoomPost
                    room={currentRoom}
                    tutor={tutor}
                    messageCount={discussionMessages.length}
                    participantCount={participants?.length || 0}
                    onLike={handleRoomLike}
                    onShare={handleRoomShare}
                    onBookmark={handleRoomBookmark}
                    isLiked={roomEngagement.isLiked}
                    isBookmarked={roomEngagement.isBookmarked}
                    likeCount={roomEngagement.likeCount}
                    showOp={true}
                />

                {aiConfig?.prompt_config?.prompt_comparison && (
                    <div className="prompt-comparison-badge" data-testid="prompt-comparison-badge">
                        <span className="prompt-comparison-version">
                            {aiConfig.prompt_config.prompt_comparison.version === 'phase0'
                                ? 'Phase 0'
                                : 'Refined'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                            {COMPARISON_PAIR_LABELS[
                                aiConfig.prompt_config.prompt_comparison.pair_id
                            ]}
                        </span>
                    </div>
                )}


                {/* Comments Section */}
                <div className="comments-section">
                    <div className="comments-header">
                        💬 Discussion ({discussionMessages.length} message{discussionMessages.length !== 1 ? 's' : ''})
                    </div>
                    
                    <div 
                        className="comments-list" 
                        ref={messagesContainerRef}
                        onScroll={handleScroll}
                    >
                        {discussionMessages.length === 0 ? (
                            <div style={{ padding: '40px 20px', textAlign: 'center', color: '#65676b' }}>
                                <p>No messages yet. Start the conversation!</p>
                            </div>
                        ) : (
                            discussionMessages.map((message) => {
                                const engagement = messageEngagements[message.id] || {
                                    likeCount: 0,
                                    dislikeCount: 0,
                                    userLiked: false,
                                    userDisliked: false
                                };
                                
                                return (
                                    <PostComment
                                        key={message.id}
                                        message={message}
                                        onLike={handleMessageLike}
                                        onReply={handleMessageReply}
                                        replyDisabled={inlineAnswerRequired}
                                        likeCount={engagement.likeCount}
                                        dislikeCount={engagement.dislikeCount}
                                        isLiked={engagement.userLiked}
                                        isDisliked={engagement.userDisliked}
                                        currentUserId={user?.id}
                                        currentUserRole={user?.current_role}
                                        onSubmitFeedback={submitMessageFeedback}
                                        feedbackStats={messageFeedbackStats[message.id]}
                                        onSubmitAssessment={handleAssessmentSubmit}
                                        assessmentAttempts={assessmentAttempts.get(message.id)}
                                        assessmentTiming={assessmentTiming ?? undefined}
                                    />
                                );
                            })
                        )}
                        
                        {/* Typing indicators */}
                        {typingUsers.length > 0 && (
                            <div style={{ padding: '12px 20px', fontSize: '13px', color: '#65676b', fontStyle: 'italic' }}>
                                {typingUsers.map(typingUser => (
                                    <div key={typingUser.userId}>
                                        <strong>{typingUser.displayName}</strong> is typing...
                                    </div>
                                ))}
                            </div>
                        )}
                        
                        {/* Invisible div to scroll to */}
                        <div ref={messagesEndRef} />
                    </div>
                    
                    {/* New Message Indicator */}
                    {showNewMessageIndicator && (
                        <div className="new-message-indicator" onClick={handleNewMessageClick}>
                            <span className="new-message-text">
                                {newMessageCount} new message{newMessageCount !== 1 ? 's' : ''}
                            </span>
                            <span className="new-message-arrow">↓</span>
                        </div>
                    )}
                </div>

                {/* Structured transfer-assessment review for tutors */}
                {user?.current_role === 'tutor' && canUseAI && transferDraft && (
                    <AssessmentDraftEditor
                        decision={transferDraft.decision}
                        itemLabel={transferDraft.itemLabel}
                        onSubmit={confirmTransferDraft}
                        // Discarding is UI-local: there is no draft row, so nothing is persisted.
                        onCancel={clearAISuggestion}
                    />
                )}
                {/* Preparing and refused-preparation states for the transfer turn. */}
                {user?.current_role === 'tutor' && canUseAI && loadingAI && !transferDraft && (
                    <p role="status" data-transfer-status="preparing" className="transfer-turn-status">
                        {currentRoom.practice_type === 'cyberbullying' ? 'Preparing a character reply…' : 'Preparing the transfer turn…'}
                    </p>
                )}
                {user?.current_role === 'tutor' && canUseAI && !transferDraft && transferTurnStatus && (
                    <div data-transfer-status={transferTurnStatus.status} className="transfer-turn-status">
                        <p role="status">{transferTurnStatus.message}</p>
                        {transferTurnStatus.status === 'retryable' && (
                            <button type="button" onClick={() => void catchUpRoom()}>
                                Refresh room state
                            </button>
                        )}
                    </div>
                )}

                {/* Legacy AI Suggestion Box for tutors */}
                {user?.current_role === 'tutor' && canUseAI && aiSuggestion && !transferDraft && (
                        <AISuggestionBox
                        suggestion={aiSuggestion}
                        supervisorReason={currentSuggestionContext?.rawDecision?.guard_reason}
                        onCopy={handleCopyAISuggestion}
                        onReject={handleRejectAISuggestion}
                        onRegenerate={handleRegenerateAIResponse}
                        isVisible={true}
                        parentMessage={currentSuggestionContext?.parentMessageContent}
                        isRegenerating={loadingAI}
                        parameterConfig={getConfigurationPreset('standard')}
                        initialParameters={aiConfig?.prompt_config || undefined}
                        quickAdjustEnabled={currentRoom.practice_type !== 'cyberbullying'}
                        character={finalCharacter}
                        onCharacterChange={updateFinalCharacter}
                        isGuardMode={finalGuardMode}
                        onToggleGuard={handleToggleSuggestionMode}
                        lockedRole={
                            isTutorRoleLocked(aiConfig?.prompt_config)
                                ? aiConfig?.prompt_config?.student_tone_lock?.chosen_role
                                : undefined
                        }
                    />
                )}

                {/* Comment Input with AI Button */}
                {canSendMessages ? (
                    <div className="comment-composer">
                        {learningProgressError && <p role="alert">{learningProgressError}</p>}
                        {inlineAnswerRequired && <p role="status">Answer the question above to continue the discussion.</p>}
                        {currentRoom.practice_type !== 'cyberbullying' && <StudentAIToneControl />}
                        <div className="comment-input-with-ai">
                            <CommentInput
                                user={user}
                                composerIdentity={composerIdentity}
                                value={messageText}
                                onChange={handleInputChange}
                                onSubmit={handleSendMessage}
                                onTyping={startTyping}
                                onStopTyping={stopTyping}
                                placeholder={inlineAnswerRequired ? 'Answer the question above to continue the discussion.' : 'Write a comment...'}
                                disabled={sendingMessage || inlineAnswerRequired}
                                isLoading={sendingMessage}
                                replyingTo={replyingTo}
                                submitBlocked={replyMentionOnly}
                                submitBlockedTitle="Add a message after the mention"
                                onCancelReply={handleCancelReply}
                            />
                            {user?.current_role === 'tutor' && canUseAI && isAIEnabled && (
                                <button
                                    onClick={() => handleGenerateAIResponse()}
                                    disabled={loadingAI || messages.length === 0}
                                    className="ai-generate-btn"
                                    title={loadingAI ? 'Generating AI response...' : `Generate AI Response${aiConfig?.model_name ? ` (${aiConfig.model_name})` : ''}`}
                                >
                                    {loadingAI ? (
                                        <>
                                            <div className="ai-loading-spinner"></div>
                                            <span className="ai-btn-text">AI</span>
                                        </>
                                    ) : (
                                        <>
                                            <span className="ai-btn-icon">✨</span>
                                            <span className="ai-btn-text">AI</span>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="comment-input-container">
                        <div className="observer-comment-notice">
                            👁️ You are in observer mode. You can view the conversation but cannot participate.
                        </div>
                        {studentSeat === 'taken' && (
                            <p role="status">Another student is now this room's learner.</p>
                        )}
                        {canOfferSeat && (
                            <div className="learner-seat-offer">
                                <p>
                                    {studentSeat === 'unknown'
                                        ? 'We could not check whether this room has a learner.'
                                        : 'This room has no learner yet.'}
                                </p>
                                <button
                                    type="button"
                                    className="btn btn-primary btn-small"
                                    onClick={handleJoinAsLearner}
                                    disabled={joiningSeat}
                                >
                                    Join as learner
                                </button>
                                {seatError && <p role="alert">{seatError}</p>}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {ratingReminder && (
                <div
                    className="rating-reminder-backdrop"
                    data-testid="rating-reminder-backdrop"
                >
                    <section
                        className="rating-reminder-dialog rating-reminder-animated"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="rating-reminder-title"
                    >
                        <div className="rating-reminder-icon" aria-hidden="true">⭐</div>
                        <h2 id="rating-reminder-title">Rate the previous response</h2>
                        <p>Please rate the latest AI or Tutor response before sending your reply.</p>
                        <blockquote>{ratingReminder.content}</blockquote>

                        <div className="rating-reminder-choice" aria-label="Response usefulness">
                            <button
                                type="button"
                                className={ratingFeedbackType === 'like' ? 'selected' : ''}
                                aria-pressed={ratingFeedbackType === 'like'}
                                disabled={submittingRequiredRating}
                                onClick={() => {
                                    setRatingFeedbackType('like');
                                    setRatingHoveredValue(0);
                                }}
                            >
                                Helpful
                            </button>
                            <button
                                type="button"
                                className={ratingFeedbackType === 'dislike' ? 'selected' : ''}
                                aria-pressed={ratingFeedbackType === 'dislike'}
                                disabled={submittingRequiredRating}
                                onClick={() => {
                                    setRatingFeedbackType('dislike');
                                    setRatingHoveredValue(0);
                                }}
                            >
                                Not helpful
                            </button>
                        </div>

                        {ratingFeedbackType && (
                            <div className="rating-reminder-details">
                                <p>
                                    {getRatingLabel(
                                        ratingFeedbackType === 'like',
                                        ratingValue > 0 ? ratingHoveredValue || ratingValue : 0
                                    )}
                                </p>
                                <div className="rating-reminder-stars" aria-label="Rating">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button
                                            key={star}
                                            type="button"
                                            className={ratingValue >= star ? 'selected' : ''}
                                            aria-label={`${star} star${star === 1 ? '' : 's'}`}
                                            disabled={submittingRequiredRating}
                                            onMouseEnter={() => setRatingHoveredValue(star)}
                                            onMouseLeave={() => setRatingHoveredValue(0)}
                                            onClick={() => setRatingValue(star)}
                                        >
                                            ★
                                        </button>
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    className="rating-reminder-submit"
                                    disabled={ratingValue === 0 || submittingRequiredRating}
                                    onClick={handleRequiredRatingSubmit}
                                >
                                    Submit rating and send
                                </button>
                            </div>
                        )}
                    </section>
                </div>
            )}

            {/* Keep learning progress subscribed while the owner/learner panel is collapsed. */}
            {waitingForTargets && user?.current_role === 'student' &&
                <p role="status">Waiting for the tutor to set up learning targets.</p>}
            {waitingForTargets && user?.current_role === 'tutor' && !showChecklist && (
                <div role="status">
                    <p>Set up learning targets before preparing a transfer assessment.</p>
                    <button type="button" onClick={() => setShowChecklist(true)}>Open Learning Targets</button>
                </div>
            )}
            {(membershipError || learnerLookupError) && <div role="status">
                <p>{membershipError || learnerLookupError}</p>
                <button type="button" onClick={() => { void loadLearner(); }}>Refresh learner membership</button>
            </div>}
            {roomId && canViewLearningProgress && (
                <ChecklistPanel
                    roomId={roomId}
                    sharedTargets={currentRoom.practice_type === 'cyberbullying'}
                    studentId={user?.current_role === 'student' ? user.id : transferStudentId}
                    readOnly={user?.current_role === 'student'}
                    onSetupStateChange={setWaitingForTargets}
                    isVisible={showChecklist}
                    onToggleVisibility={() => setShowChecklist(!showChecklist)}
                    progressLocked={currentRoom.guard_mode === true}
                />
            )}

            {/* AI Settings Modal */}
            {showAISettings && (
                <AIAssistantSettings onClose={() => setShowAISettings(false)} />
            )}

            {/* Download Modal */}
            {showDownloadModal && (
                <div className="modal-overlay" onClick={() => setShowDownloadModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>Download Room Data</h3>
                        <p>Choose a format to download:</p>
                        <div className="download-options">
                            <button 
                                className="btn btn-primary"
                                onClick={() => {
                                    downloadChatHistory('txt');
                                    setShowDownloadModal(false);
                                }}
                            >
                                Chat History (TXT)
                            </button>
                            <button 
                                className="btn btn-primary"
                                onClick={() => {
                                    downloadChatHistory('json');
                                    setShowDownloadModal(false);
                                }}
                            >
                                Complete Data (JSON)
                            </button>
                            <button
                                className="btn btn-primary"
                                aria-describedby="visual-report-hint"
                                onClick={() => {
                                    downloadChatHistory('html');
                                    setShowDownloadModal(false);
                                }}
                            >
                                Visual Report (HTML)
                            </button>
                            <small id="visual-report-hint">Best for viewing — opens in any browser</small>
                            <button 
                                className="btn btn-secondary"
                                onClick={() => setShowDownloadModal(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Clear Chat History Confirmation Modal */}
            {showClearChatModal && (
                <div className="modal-overlay" onClick={() => setShowClearChatModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>Clear Chat History</h3>
                        <p>Are you sure you want to clear all chat history for this room?</p>
                        <p><strong>📁 Backup Protection:</strong> A complete JSON backup of all chat data will be automatically downloaded before deletion to ensure no data is lost.</p>
                        <p><strong>Warning:</strong> After the backup, all user messages will be permanently deleted from the room. Pre-populated messages will be preserved.</p>
                        <div className="modal-actions">
                            <button 
                                className="btn btn-danger"
                                onClick={handleClearChatHistory}
                                disabled={clearingChat}
                            >
                                {clearingChat ? 'Creating backup & clearing...' : 'Download Backup & Clear History'}
                            </button>
                            <button 
                                className="btn btn-secondary"
                                onClick={() => setShowClearChatModal(false)}
                                disabled={clearingChat}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RoomPagePost;
