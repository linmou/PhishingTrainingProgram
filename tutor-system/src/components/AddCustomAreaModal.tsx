import React, { useState } from 'react';
import { X, Plus, AlertCircle } from 'lucide-react';
import { ChecklistItem } from '../types/checklist';
import './AddCustomAreaModal.css';
import { KnowledgePointFields, emptyKnowledgePoint } from './KnowledgePointFields';
import { isKnowledgePoint, renderPoint } from '../services/knowledgePoints';
import type { KnowledgePoint } from '../services/knowledgePoints';

interface AddCustomAreaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (
    areaText: string,
    priority: ChecklistItem['priority'],
    point: KnowledgePoint
  ) => Promise<void>;
}

const AddCustomAreaModal: React.FC<AddCustomAreaModalProps> = ({
  isOpen,
  onClose,
  onAdd
}) => {
  const [point, setPoint] = useState(() => emptyKnowledgePoint('custom'));
  const [priority, setPriority] = useState<ChecklistItem['priority']>('important');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isKnowledgePoint(point)) {
      setError('Define the title, recognition task, and behavior task.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      
      await onAdd(renderPoint(point), priority, point);
      
      // Reset form
      setPoint(emptyKnowledgePoint('custom'));
      setPriority('important');
      
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add custom area');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setPoint(emptyKnowledgePoint('custom'));
      setPriority('important');
      setError(null);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Add Custom Learning Area</h3>
          <button
            className="modal-close"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="priority">Priority:</label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as ChecklistItem['priority'])}
              disabled={isSubmitting}
              className="form-select"
            >
              <option value="critical">🔴 Critical - Essential for safety</option>
              <option value="important">🟡 Important - Recommended skill</option>
              <option value="optional">⚪ Optional - Additional knowledge</option>
            </select>
          </div>

          <div className="form-group">
            <KnowledgePointFields point={point} onChange={setPoint} id="custom-area" disabled={isSubmitting} />
          </div>

          {error && (
            <div className="form-error">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <div className="modal-actions">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="button-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !isKnowledgePoint(point)}
              className="button-primary"
            >
              {isSubmitting ? (
                <>
                  <div className="spinner" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus size={16} />
                  Add Area
                </>
              )}
            </button>
          </div>
        </form>

        <div className="modal-tips">
          <h4>💡 Tips for Creating Effective Learning Areas:</h4>
          <ul>
            <li><strong>Be specific:</strong> "Check for urgent language like 'Act now!'" vs "Look for urgency"</li>
            <li><strong>Include context:</strong> Explain why this skill matters for online safety</li>
            <li><strong>Make it actionable:</strong> Students should know exactly what to look for or do</li>
            <li><strong>Consider difficulty:</strong> Start with basic concepts before advanced ones</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AddCustomAreaModal;
