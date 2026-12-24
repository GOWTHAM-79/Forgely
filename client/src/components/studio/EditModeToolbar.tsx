import React from 'react';
import { Move, RotateCcw, Maximize2, Copy, Trash2, EyeOff, Eye, Maximize, ClipboardCopy } from 'lucide-react';

interface EditModeToolbarProps {
  editMode: boolean;
  setEditMode: (v: boolean) => void;
  transformMode: 'translate' | 'rotate' | 'scale';
  setTransformMode: (v: 'translate' | 'rotate' | 'scale') => void;
  selectedId: string | null;
  onResetPart: () => void;
  onDuplicatePart: () => void;
  onDeletePart: () => void;
  onHidePart: () => void;
  onIsolatePart: () => void;
  onShowAllParts: () => void;
  onCloneAssembly: () => void;
}

export const EditModeToolbar: React.FC<EditModeToolbarProps> = ({
  editMode, setEditMode, transformMode, setTransformMode, selectedId,
  onResetPart, onDuplicatePart, onDeletePart, onHidePart, onIsolatePart, onShowAllParts, onCloneAssembly
}) => {
  return (
    <div className="sidebar-section">
      <h3>Edit Mode</h3>
      <button 
        className={`btn-mode ${editMode ? 'active-mode' : 'inactive-mode'}`}
        onClick={() => setEditMode(!editMode)}
      >
        {editMode ? 'Exit Edit Mode' : 'Enter Edit Mode'}
      </button>

      {editMode && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          
          <div className="tool-grid">
            <button className={transformMode === 'translate' ? 'tool-btn active' : 'tool-btn'} onClick={() => setTransformMode('translate')} title="Move (G)">
              <Move size={16} />
              <span>Move</span>
            </button>
            <button className={transformMode === 'rotate' ? 'tool-btn active' : 'tool-btn'} onClick={() => setTransformMode('rotate')} title="Rotate (R)">
              <RotateCcw size={16} />
              <span>Rotate</span>
            </button>
            <button className={transformMode === 'scale' ? 'tool-btn active' : 'tool-btn'} onClick={() => setTransformMode('scale')} title="Scale (S)">
              <Maximize2 size={16} />
              <span>Scale</span>
            </button>
          </div>

          {selectedId && (
            <div className="tool-grid">
              <button className="tool-btn" onClick={onResetPart} title="Reset Position"><RotateCcw size={16} /><span>Reset</span></button>
              <button className="tool-btn" onClick={onDuplicatePart} title="Duplicate Part"><Copy size={16} /><span>Clone</span></button>
              <button className="tool-btn danger" onClick={onDeletePart} title="Delete Part"><Trash2 size={16} /><span>Delete</span></button>
              <button className="tool-btn" onClick={onHidePart} title="Hide Part"><EyeOff size={16} /><span>Hide</span></button>
              <button className="tool-btn" onClick={onIsolatePart} title="Isolate Part"><Maximize size={16} /><span>Isolate</span></button>
              <button className="tool-btn" onClick={onShowAllParts} title="Show All Parts"><Eye size={16} /><span>Unhide</span></button>
            </div>
          )}

          <button 
              className="btn-accent" 
              onClick={onCloneAssembly} 
              style={{ width: '100%', justifyContent: 'center' }}
          >
              <ClipboardCopy size={15} /> Clone Full Assembly
          </button>
        </div>
      )}
    </div>
  );
};
