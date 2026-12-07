import React, { useState, useCallback } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ChevronDown, 
  ChevronUp, 
  Plus, 
  Download, 
  Settings,
  Eye,
  EyeOff,
  RotateCcw,
  Edit,
  Zap
} from 'lucide-react';
import { ChecklistItem, SessionChecklist } from '../types/checklist';
import { useChecklist } from '../hooks/useChecklist';
import { ChecklistGenerationModal } from './ChecklistGenerationModal';
import { ManualChecklistInput } from './ManualChecklistInput';
import AddCustomAreaModal from './AddCustomAreaModal';
import EvidenceModal from './EvidenceModal';
import { transferAssessmentService } from '../services/transferAssessmentService';
import { useOptionalAuth } from '../contexts/AuthContext';
import './ChecklistPanel.css';
import { CYBERBULLYING_LEARNING_TARGETS } from '../services/detectionTemplates';
import { newRequestId } from '../utils/requestId';
import { hasCompleteFieldEvidence } from '../services/learningFieldCoverage';
import type { LearningField } from '../services/learningFieldCoverage';
import { isKnowledgePoint, renderPoint } from '../services/knowledgePoints';
import type { KnowledgePoint } from '../services/knowledgePoints';
import { KnowledgePointFields, emptyKnowledgePoint } from './KnowledgePointFields';

interface ChecklistPanelProps {
  sharedTargets?: boolean;
  roomId: string;
  transferEnabled?: boolean;
  studentId?: string | null;
  isVisible: boolean;
  onToggleVisibility: () => void;
  progressLocked?: boolean;
  readOnly?: boolean;
  onSetupStateChange?: (waiting: boolean) => void;
}

interface ChecklistItemComponentProps {
  item: ChecklistItem;
  onStatusChange: (itemId: string, newStatus: ChecklistItem['status']) => void;
  onUnderstandingChange: (itemId: string, level: ChecklistItem['understanding_level']) => void;
  onPriorityChange: (itemId: string, newPriority: ChecklistItem['priority']) => void;
  onAddNote: (itemId: string, note: string) => Promise<boolean | void>;
  onViewEvidence: (itemId: string) => void;
  onEditItem: (itemId: string, point: KnowledgePoint) => Promise<boolean | void>;
  progressLocked?: boolean;
  transferPolicy?: boolean;
  readOnly?: boolean;
}

const serializeChecklistItem = (item: ChecklistItem) => ({
  id: item.id,
  target_key: item.target_key ?? null,
  area_text: item.area_text,
  learning_fields: item.learning_fields ?? null,
  learning_fields_version: item.learning_fields_version ?? null,
  field_evidence: item.field_evidence ?? {},
  item_type: item.item_type,
  priority: item.priority ?? 'optional',
  status: item.status,
  understanding_level: item.understanding_level ?? 'none',
  tutor_notes: item.tutor_notes,
  attempts_count: item.attempts_count,
  last_addressed: item.last_addressed ? new Date(item.last_addressed).toISOString() : null,
  coverage_evidence: item.coverage_evidence.map(evidence => ({
    id: evidence.id,
    evidence_text: evidence.evidence_text,
    analysis: evidence.analysis,
    confidence_score: evidence.confidence_score,
    detection_method: evidence.detection_method,
    timestamp: new Date(evidence.timestamp).toISOString(),
    message_id: evidence.message_id ?? null
  }))
});

const ChecklistItemComponent: React.FC<ChecklistItemComponentProps> = ({
  item,
  onStatusChange,
  onUnderstandingChange,
  onPriorityChange,
  onAddNote,
  onViewEvidence,
  onEditItem,
  progressLocked = false,
  transferPolicy = false,
  readOnly = false
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [editingNote, setEditingNote] = useState(false);
  const [noteText, setNoteText] = useState(item.tutor_notes);
  const [editingText, setEditingText] = useState(false);
  const [pointDraft, setPointDraft] = useState(() => item.learning_fields
    ? { key: item.id, title: item.area_text.split('\n')[0], fields: item.learning_fields }
    : { ...emptyKnowledgePoint(item.id), title: item.area_text });
  const allFieldsDemonstrated = item.learning_fields
    ? hasCompleteFieldEvidence(item.learning_fields, item.field_evidence, item.learning_fields_version) : false;
  const historicalItem = !item.learning_fields && !item.id.startsWith('draft-');
  const [savingNote, setSavingNote] = useState(false);
  const [savingText, setSavingText] = useState(false);

  // A remote update may change either saved field while the other is being edited.
  React.useEffect(() => {
    if (!editingText) {
      setPointDraft(item.learning_fields
        ? { key: item.id, title: item.area_text.split('\n')[0], fields: item.learning_fields }
        : { ...emptyKnowledgePoint(item.id), title: item.area_text });
    }
  }, [item.area_text, item.learning_fields, item.id, editingText]);
  React.useEffect(() => {
    if (!editingNote) setNoteText(item.tutor_notes);
  }, [item.tutor_notes, editingNote]);

  const getStatusIcon = (status: ChecklistItem['status']) => {
    switch (status) {
      case 'covered':
        return <CheckCircle2 size={16} className="status-icon covered" />;
      case 'partially_covered':
        return <Clock size={16} className="status-icon partial" />;
      case 'needs_review':
        return <AlertTriangle size={16} className="status-icon review" />;
      default:
        return <div className="status-icon pending" />;
    }
  };

  const getPriorityColor = (priority: ChecklistItem['priority']) => {
    switch (priority || 'optional') {
      case 'critical': return 'priority-critical';
      case 'important': return 'priority-important';
      default: return 'priority-optional';
    }
  };

  const getUnderstandingBadge = (level: ChecklistItem['understanding_level']) => {
    const badges = {
      'excellent': { text: 'Excellent', class: 'understanding-excellent' },
      'good': { text: 'Good', class: 'understanding-good' },
      'basic': { text: 'Basic', class: 'understanding-basic' },
      'none': { text: 'None', class: 'understanding-none' }
    };
    return badges[level || 'none'];
  };

  const handleSaveNote = async () => {
    if (savingNote) return;
    setSavingNote(true);
    try {
      if (await onAddNote(item.id, noteText) !== false) setEditingNote(false);
    } catch {
      // The hook reports the failure; retain the editor and its unsaved draft.
    } finally {
      setSavingNote(false);
    }
  };

  const handleSaveItemText = async () => {
    if (savingText || !isKnowledgePoint(pointDraft)) return;
    const nextText = renderPoint(pointDraft);
    if (nextText === item.area_text) {
      setEditingText(false);
      return;
    }
    setSavingText(true);
    try {
      if (await onEditItem(item.id, pointDraft) !== false) setEditingText(false);
    } catch {
      // A rejected save must not replace the draft with the last server value.
    } finally {
      setSavingText(false);
    }
  };

  const handleCancelEditText = () => {
    setEditingText(false);
  };

  return (
    <div className={`checklist-item ${getPriorityColor(item.priority)}`}>
      <div className="checklist-item-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="checklist-item-main">
          {getStatusIcon(item.status)}
          <span className="checklist-item-text">{item.area_text}</span>
          <div className="checklist-item-badges">
            <span className={`priority-badge ${getPriorityColor(item.priority)}`}>
              {(item.priority || 'optional').toUpperCase()}
            </span>
            {item.status !== 'pending' && (
              <span className={`understanding-badge ${getUnderstandingBadge(item.understanding_level).class}`}>
                {getUnderstandingBadge(item.understanding_level).text}
              </span>
            )}
          </div>
        </div>
        <div className="checklist-item-controls">
          {item.coverage_evidence.length > 0 && (
            <button
              className="evidence-button"
              onClick={(e) => {
                e.stopPropagation();
                onViewEvidence(item.id);
              }}
              title="View evidence"
            >
              <Eye size={14} />
            </button>
          )}
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>

      {isExpanded && (
        <div className="checklist-item-details">
          {readOnly && <div className="checklist-item-controls-expanded">
            <span>Status: {item.status.replace(/_/g, ' ')}</span>
            <span>Understanding: {getUnderstandingBadge(item.understanding_level).text}</span>
          </div>}
          {!readOnly && <div className="checklist-item-controls-expanded">
            <div className="control-group">
              <label htmlFor={`status-${item.id}`}>Status:</label>
              <select
                id={`status-${item.id}`}
                value={item.status}
                onChange={(e) => onStatusChange(item.id, e.target.value as ChecklistItem['status'])}
                className="status-select"
                disabled={progressLocked || historicalItem}
              >
                <option value="pending">Pending</option>
                <option value="partially_covered">Partially Covered</option>
                <option value="covered" disabled={!allFieldsDemonstrated}>Covered</option>
                <option value="needs_review">Needs Review</option>
              </select>
            </div>

            <div className="control-group">
              <label htmlFor={`understanding-${item.id}`}>Understanding:</label>
              <select
                id={`understanding-${item.id}`}
                value={item.understanding_level || 'none'}
                onChange={(e) => onUnderstandingChange(item.id, e.target.value as ChecklistItem['understanding_level'])}
                className="understanding-select"
                disabled={progressLocked || historicalItem}
              >
                <option value="none">None</option>
                <option value="basic">Basic</option>
                <option value="good" disabled={!allFieldsDemonstrated}>Good</option>
                {!transferPolicy && <option value="excellent">Excellent</option>}
              </select>
            </div>

            <div className="control-group">
              <label>Priority:</label>
              <select
                value={item.priority}
                onChange={(e) => onPriorityChange(item.id, e.target.value as ChecklistItem['priority'])}
                className="priority-select"
                disabled={progressLocked}
              >
                <option value="critical">Critical</option>
                <option value="important">Important</option>
                <option value="optional">Optional</option>
              </select>
            </div>
          </div>}

          <div className="checklist-item-text-edit">
            <div className="text-edit-header">
              <label>Item Text:</label>
              {!editingText && !progressLocked && !readOnly && !historicalItem && (
                <button
                  className="edit-text-button"
                  onClick={() => setEditingText(true)}
                >
                  <Edit size={14} />
                  Edit
                </button>
              )}
            </div>
            {editingText && !readOnly ? (
              <div className="text-editor">
                <KnowledgePointFields point={pointDraft} onChange={setPointDraft}
                  id={'edit-' + item.id} disabled={savingText} />
                <div className="text-actions">
                  <button onClick={handleSaveItemText} className="save-text" disabled={savingText || !isKnowledgePoint(pointDraft)}>Save</button>
                  <button onClick={handleCancelEditText} className="cancel-text" disabled={savingText}>Cancel</button>
                </div>
              </div>
            ) : (readOnly || !transferPolicy || !progressLocked) ? (
              <div className="text-display">
                {item.area_text}
              </div>
            ) : null}
          </div>

          {item.learning_fields && <dl className="knowledge-field-progress">
            {Object.entries(item.learning_fields).map(([field, definition]) => {
              const evidence = item.field_evidence?.[field as LearningField];
              return <div key={field}>
                <dt>{field.charAt(0).toUpperCase() + field.slice(1)}: {evidence?.verdict || 'missing'}</dt>
                <dd>{definition}</dd>
                {evidence && <dd><q>{evidence.evidence_quote}</q> — {evidence.explanation}</dd>}
              </div>;
            })}
          </dl>}
          {historicalItem && <p>Historical knowledge point: original targets and results are preserved.</p>}

          <div className="checklist-item-notes">
            <div className="notes-header">
              <label>Tutor Notes:</label>
              {!editingNote && !readOnly && (
                <button
                  className="edit-note-button"
                  onClick={() => setEditingNote(true)}
                >
                  Edit
                </button>
              )}
            </div>
            {editingNote && !readOnly ? (
              <div className="note-editor">
                <textarea
                  value={noteText}
                  disabled={savingNote}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add notes about student's understanding..."
                  rows={3}
                />
                <div className="note-actions">
                  <button onClick={handleSaveNote} className="save-note" disabled={savingNote}>Save</button>
                  <button onClick={() => setEditingNote(false)} className="cancel-note" disabled={savingNote}>Cancel</button>
                </div>
              </div>
            ) : (
              <div className="note-display">
                {item.tutor_notes || <span className="no-notes">No notes added</span>}
              </div>
            )}
          </div>

          {item.coverage_evidence.length > 0 && (
            <div className="evidence-summary">
              <strong>Latest Evidence:</strong>
              <div className="evidence-item">
                <div className="evidence-text">"{item.coverage_evidence[0].evidence_text}"</div>
                <div className="evidence-meta">
                  {item.coverage_evidence[0].detection_method === 'ai_analysis' ? 'AI Analysis' : item.coverage_evidence[0].detection_method} • 
                  Confidence: {item.coverage_evidence[0].confidence_score}%
                </div>
                <div className="evidence-analysis">{item.coverage_evidence[0].analysis}</div>
                <div className="evidence-timestamp">{new Date(item.coverage_evidence[0].timestamp).toLocaleString()}</div>
              </div>
            </div>
          )}

          <div className="item-metadata">
            <div className="metadata-item">
              <strong>Attempts:</strong> {item.attempts_count}
            </div>
            {item.last_addressed && (
              <div className="metadata-item">
                <strong>Last Addressed:</strong> {new Date(item.last_addressed).toLocaleString()}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const ChecklistPanel: React.FC<ChecklistPanelProps> = ({
  roomId,
  studentId = null,
  sharedTargets = false,
  isVisible,
  onToggleVisibility,
  progressLocked = false,
  readOnly = false,
  onSetupStateChange
}) => {
  const auth = useOptionalAuth();
  const isReadOnly = readOnly || auth?.user?.current_role === 'student';
  const canSetupTargets = !isReadOnly && !sharedTargets && auth?.user?.current_role === 'tutor';
  // Use the enhanced service layer hook
  const { 
    checklist,
    priorChecklist,
    loading, 
    error,
    liveError,
    progress,
    updateItem,
    refreshChecklist,
    // New enhanced functionality
    showGenerationModal,
    showManualInput,
    startSmartGeneration,
    openManualInput,
    closeModals,
    handleSetupAI,
    handleManualSubmit
  } = useChecklist(roomId, { enabled: true, studentId });

  const [showAddCustomArea, setShowAddCustomArea] = useState(false);
  const [evidenceSelection, setEvidenceSelection] = useState<{ scope: string; itemId: string } | null>(null);
  const evidenceScope = JSON.stringify([
    roomId, studentId, auth?.user?.id,
    checklist?.id, checklist?.student_id
  ]);
  const evidenceOwner = studentId || (auth?.user?.current_role === 'student' ? auth.user.id : null);
  const evidenceMatchesScope = checklist?.room_id === roomId
    && (!evidenceOwner || checklist.student_id === evidenceOwner);
  const evidenceItem = evidenceMatchesScope && evidenceSelection?.scope === evidenceScope
    ? [...(checklist?.detection_areas || []), ...(checklist?.verification_steps || [])]
      .find(item => item.id === evidenceSelection.itemId) || null
    : null;
  React.useEffect(() => {
    if (!isVisible || loading || !evidenceItem) setEvidenceSelection(null);
  }, [isVisible, loading, evidenceItem]);
  const transferPolicy = checklist?.progress_policy_version === 'transfer_v1';
  const setupRequired = (!checklist ||
    checklist.detection_areas.length + checklist.verification_steps.length === 0);
  const progressControlsLocked = progressLocked || sharedTargets || isReadOnly;
  React.useEffect(() => {
    if (!loading && !error) onSetupStateChange?.(setupRequired);
  }, [loading, error, setupRequired, onSetupStateChange]);

  const handleStatusChange = async (itemId: string, newStatus: ChecklistItem['status']) => {
    if (progressControlsLocked) return;
    try {
      await updateItem(itemId, { status: newStatus });
    } catch (err) {
      console.error('Failed to update status:', err);
      // Error handling is done in the hook
    }
  };

  const handlePriorityChange = async (itemId: string, newPriority: ChecklistItem['priority']) => {
    if (isReadOnly) return;
    try {
      await updateItem(itemId, { priority: newPriority });
    } catch (err) {
      console.error('Failed to update priority:', err);
    }
  };

  const handleUnderstandingChange = async (itemId: string, level: ChecklistItem['understanding_level']) => {
    if (progressControlsLocked) return;
    await updateItem(itemId, { understanding_level: level });
  };

  const handleAddNote = async (itemId: string, note: string) => {
    if (isReadOnly) return false;
    try {
      return await updateItem(itemId, { tutor_notes: note });
    } catch (err) {
      console.error('Failed to save note:', err);
      return false;
    }
  };

  const handleViewEvidence = (itemId: string) => {
    if (!evidenceMatchesScope || loading) return;
    setEvidenceSelection({ scope: evidenceScope, itemId });
  };

  const exportChecklistReport = useCallback((exportedChecklist: SessionChecklist | null) => {
    if (!exportedChecklist) {
      return;
    }

    const allItems = [...exportedChecklist.detection_areas, ...exportedChecklist.verification_steps];
    const safeTemplateName = exportedChecklist.template_name
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^a-zA-Z0-9_-]/g, '');
    const exportDate = new Date().toISOString().split('T')[0];

    const coveredItems = allItems.filter(item => item.status === 'covered').length;
    const exportData = {
      room_id: roomId,
      template_name: exportedChecklist.template_name,
      exported_at: new Date().toISOString(),
      summary: {
        completion_percentage: allItems.length ? Math.round(coveredItems / allItems.length * 100) : 0,
        total_items: allItems.length,
        covered_items: coveredItems,
        partially_covered_items: allItems.filter(item => item.status === 'partially_covered').length,
        pending_items: allItems.filter(item => item.status === 'pending').length
      },
      target_version: exportedChecklist.target_version ?? null,
      student_id: exportedChecklist.student_id ?? null,
      progress_policy_version: exportedChecklist.progress_policy_version,
      detection_areas: exportedChecklist.detection_areas.map(serializeChecklistItem),
      verification_steps: exportedChecklist.verification_steps.map(serializeChecklistItem)
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const downloadUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement('a');

    downloadLink.href = downloadUrl;
    downloadLink.download = `${safeTemplateName || 'learning_progress'}_learning_progress_${exportDate}.json`;

    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(downloadUrl);
  }, [roomId]);
  const handleExportReport = () => exportChecklistReport(checklist);
  const handleExportHistoricalReport = () => exportChecklistReport(priorChecklist);
  const historicalNotice = priorChecklist ? <div>
    <p>Historical learning records are preserved for export. New targets require learner-owned setup.</p>
    <button onClick={handleExportHistoricalReport}>Export Historical Progress</button>
  </div> : null;

  const handleAddCustomArea = async (
    areaText: string, 
    priority: ChecklistItem['priority'],
    point: KnowledgePoint
  ) => {
    if (isReadOnly) return;
    try {
      // Default to 'detection_area' since we removed the type selector
      const itemType = 'detection_area';
      console.log('Adding custom area:', { areaText, itemType, priority });
      
      if (transferPolicy) {
        const itemId = newRequestId('item');
        await transferAssessmentService.editLearningProgress({
          roomId,
          itemId,
          action: 'add_item',
          updates: { area_text: areaText, item_type: itemType, priority,
            learning_fields: point.fields },
        });
      } else {
        throw new Error('Learner-owned targets must be initialized before adding an area.');
      }
      
      // Refresh the checklist to show the new area
      await refreshChecklist();
      
      console.log('✅ Custom area added successfully');
    } catch (error) {
      console.error('Failed to add custom area:', error);
      throw error;
    }
  };

  const handleEditItem = async (itemId: string, point: KnowledgePoint) => {
    if (isReadOnly) return false;
    try {
      console.log('Editing checklist item:', { itemId, point });
      return await updateItem(itemId, { area_text: renderPoint(point), learning_fields: point.fields });
    } catch (err) {
      console.error('Failed to edit item text:', err);
      return false;
    }
  };

  const groupItemsByPriority = (items: ChecklistItem[]) => {
    return {
      critical: items.filter(item => item.priority === 'critical'),
      important: items.filter(item => item.priority === 'important'),
      optional: items.filter(item => !item.priority || item.priority === 'optional')
    };
  };

  const warnings = <>
    {liveError && <div className="checklist-error" role="status"><p>{liveError}</p></div>}
    {error && (checklist || !isVisible || showManualInput) && <SyncWarning error={error} draft={Boolean(checklist?.id.startsWith('draft-'))} onRetry={refreshChecklist} />}
  </>;

  if (!isVisible) {
    return (
      <div className="checklist-panel-collapsed">
        <button className="checklist-toggle" onClick={onToggleVisibility}>
          <Settings size={16} />
          <span>Learning Progress</span>
        </button>
        {historicalNotice}
        {warnings}
      </div>
    );
  }

  if (loading && !checklist && !showManualInput) {
    return (
      <div className="checklist-panel">
        <div className="checklist-header">
          <div className="checklist-title">
            <Settings size={16} />
            <span>Learning Progress</span>
          </div>
          <button className="checklist-close" onClick={onToggleVisibility}>
            <EyeOff size={16} />
          </button>
        </div>
        {historicalNotice}
        {warnings}
        <div className="checklist-loading">Loading checklist...</div>
      </div>
    );
  }

  if (error && !checklist && !showManualInput) {
    return (
      <div className="checklist-panel">
        <div className="checklist-header">
          <div className="checklist-title">
            <Settings size={16} />
            <span>Learning Progress</span>
          </div>
          <button className="checklist-close" onClick={onToggleVisibility}>
            <EyeOff size={16} />
          </button>
        </div>
        {historicalNotice}
        {warnings}
        <div className="checklist-error">
          <p>Error: {error}</p>
          <button onClick={refreshChecklist} className="retry-button">
            <RotateCcw size={14} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!checklist && sharedTargets) {
    return <section className="checklist-panel">
      <div className="checklist-header"><h3>Learning Progress</h3>
        <button onClick={onToggleVisibility} aria-label="Close Learning Progress"><EyeOff size={16} /></button>
      </div>
      {historicalNotice}
      {warnings}
      <p>Learner progress begins when a learner joins.</p>
      <ol>{CYBERBULLYING_LEARNING_TARGETS.map(target => <li key={target.key}>{target.description}</li>)}</ol>
      <button onClick={refreshChecklist} className="action-button secondary"><RotateCcw size={14} />Refresh</button>
    </section>;
  }
  if (!checklist || setupRequired || (canSetupTargets && showManualInput)) {
    const savedTargetsArrived = Boolean(checklist && !checklist.id.startsWith('draft-')
      && transferPolicy
      && checklist.detection_areas.length + checklist.verification_steps.length > 0);
    return (
      <div className="checklist-panel">
        <div className="checklist-header">
          <div className="checklist-title">
            <Settings size={16} />
            <span>Learning Progress</span>
          </div>
          <button className="checklist-close" onClick={onToggleVisibility}>
            <EyeOff size={16} />
          </button>
        </div>
        {historicalNotice}
        {warnings}
        {/* Show manual input form */}
        {canSetupTargets && showManualInput && (
          <div className="checklist-manual-input">
            {savedTargetsArrived && <p role="status">
              Targets were saved while this form was open. Your text is still here to copy.
              Cancel to view and edit the saved targets.
            </p>}
            <ManualChecklistInput
              onSubmit={handleManualSubmit}
              submitDisabled={savedTargetsArrived}
              onCancel={closeModals}
              title="Enter Learning Targets"
              allowVerificationOnly
            />
          </div>
        )}
        
        {/* Show generation options when no manual input */}
        {(!showManualInput || !canSetupTargets) && (
          <div className="checklist-empty">
            {!canSetupTargets && <p>Waiting for the tutor to set up learning targets.</p>}
            {canSetupTargets && !studentId && <p>Targets are saved locally and sync when a learner joins.</p>}
            {canSetupTargets && <div className="checklist-generation-options">
              <button 
                onClick={() => startSmartGeneration()}
                className="generate-checklist-button primary"
                disabled={loading}
              >
                <Zap size={16} />
                {loading ? 'Generating...' : 'Generate Learning Targets'}
              </button>
              <button 
                onClick={openManualInput} 
                className="manual-checklist-button secondary"
                disabled={loading}
              >
                <Edit size={16} />
                {'Enter Manually'}
              </button>
            </div>}
          </div>
        )}
        
        <button onClick={refreshChecklist} className="action-button secondary" disabled={loading}>
          <RotateCcw size={14} />Refresh
        </button>
        {/* Generation modal */}
        {canSetupTargets && showGenerationModal && (
          <ChecklistGenerationModal
            mode={showGenerationModal.mode}
            message={showGenerationModal.message}
            onClose={closeModals}
            onSetupAI={handleSetupAI}
            onManualInput={openManualInput}
            onUseTemplate={undefined}
            onEditAIPrompt={() => {
              closeModals();
              // TODO: Navigate to AI settings
              console.log('Navigating to AI settings...');
            }}
          />
        )}
      </div>
    );
  }

  // Combine all checklist items
  const allItems = [...checklist.detection_areas, ...checklist.verification_steps];
  const itemGroups = groupItemsByPriority(allItems);

  return (
    <div className="checklist-panel">
      <div className="checklist-header">
        <div className="checklist-title">
          <Settings size={16} />
          <span>Learning Progress</span>
        </div>
        <button className="checklist-close" onClick={onToggleVisibility} aria-label="Close Learning Progress">
          <EyeOff size={16} />
        </button>
        {progressLocked && (
          <div role="status" className="checklist-guard-notice">
            Learning progression is locked while Guard Mode is active. Corrective messages remain enabled.
          </div>
        )}
        {transferPolicy && !sharedTargets && (
          <div role="status" className="checklist-transfer-notice">
            Transfer policy is active. Progress is derived from recorded learner evidence or an explicit teacher confirmation.
          </div>
        )}
      </div>

      {historicalNotice}
      {warnings}

      <fieldset className="checklist-content"
        disabled={loading && checklist.id.startsWith('draft-')}
        style={{ border: 0, margin: 0, minWidth: 0 }}>
        <div className="checklist-summary">
          <div className="template-info">
            <strong>{checklist.template_name}</strong>
          </div>
          <div className="progress-display">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progress?.completion_percentage || 0}%` }}
              />
            </div>
            <div className="progress-text">
              {progress?.completion_percentage?.toFixed(1) || 0}% Complete 
              ({progress?.covered_areas || 0}/{allItems.length} items)
            </div>
            <div className="progress-counts">
              <span>Covered: {progress?.covered_areas || 0}</span>
              <span>Partially Covered: {progress?.partially_covered_areas || 0}</span>
              <span>Pending: {Math.max(0, allItems.length - (progress?.covered_areas || 0) - (progress?.partially_covered_areas || 0))}</span>
            </div>
          </div>
        </div>

        <div className="checklist-sections">
          {/* All Items in One List */}
          <div className="checklist-section">
            <div className="section-content">
              {/* One flat keyed list keeps editors mounted when an item's priority changes. */}
              {(['critical', 'important', 'optional'] as const).flatMap(priority => {
                const items = itemGroups[priority];
                if (!items.length) return [];
                const labels = { critical: '🔴 Critical', important: '🟡 Important', optional: '⚪ Optional' };
                return [
                  <div key={`heading-${priority}`} className={`priority-group ${priority}`}>
                    <h4>{labels[priority]} Items ({items.length})</h4>
                  </div>,
                  ...items.map(item => <ChecklistItemComponent
                    key={item.id}
                    item={item}
                    onStatusChange={handleStatusChange}
                    onUnderstandingChange={handleUnderstandingChange}
                    onPriorityChange={handlePriorityChange}
                    onAddNote={handleAddNote}
                    onViewEvidence={handleViewEvidence}
                    onEditItem={handleEditItem}
                    progressLocked={progressControlsLocked}
                    transferPolicy={transferPolicy}
                    readOnly={isReadOnly}
                  />)
                ];
              })}
            </div>
          </div>
        </div>

        <div className="checklist-actions">
          {!transferPolicy && canSetupTargets && (
            <>
              <button
                className="action-button primary"
                onClick={() => startSmartGeneration()}
                disabled={loading || progressControlsLocked}
              >
                <Zap size={16} />
                Generate Learning Targets
              </button>
              <button
                className="action-button secondary"
                onClick={openManualInput}
                disabled={loading || progressControlsLocked}
              >
                <Edit size={16} />
                Enter Manually
              </button>
            </>
          )}
          {!sharedTargets && !isReadOnly && allItems.every(item => Boolean(item.learning_fields)) && <button
            className="action-button primary"
            onClick={() => setShowAddCustomArea(true)}
            disabled={progressControlsLocked}
          >
            <Plus size={16} />
            Add Custom Area
          </button>}
          <button 
            className="action-button secondary"
            onClick={handleExportReport}
          >
            <Download size={16} />
            Export Report
          </button>
          <button 
            className="action-button secondary"
            onClick={refreshChecklist}
            disabled={loading}
          >
            <RotateCcw size={16} />
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </fieldset>

      {/* Add Custom Area Modal */}
      {!isReadOnly && <AddCustomAreaModal
        isOpen={showAddCustomArea}
        onClose={() => setShowAddCustomArea(false)}
        onAdd={handleAddCustomArea}
      />}
      
      <EvidenceModal
        isOpen={evidenceItem !== null}
        item={evidenceItem}
        onClose={() => setEvidenceSelection(null)}
      />
    </div>
  );
};

export default ChecklistPanel;

function SyncWarning({ error, draft, onRetry }: { error: string; draft: boolean; onRetry: () => void }) {
  return <div className={draft ? 'checklist-error checklist-sync-failed' : 'checklist-error'} role={draft ? 'alert' : 'status'}>
    {draft && <strong>Learning targets are not saved. Learner progress is not being recorded.</strong>}
    <p>{error}</p>
    <button onClick={onRetry} className="retry-button"><RotateCcw size={14} />{draft ? 'Retry sync' : 'Retry'}</button>
  </div>;
}
