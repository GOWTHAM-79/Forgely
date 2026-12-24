import React from 'react';
import { Layers } from 'lucide-react';

interface AssemblyViewPanelProps {
  assemblyMode: boolean;
  setAssemblyMode: (v: boolean) => void;
  explodeAmount: number;
  setExplodeAmount: (v: number) => void;
  showLabels: boolean;
  setShowLabels: (v: boolean) => void;
  showDimensions: boolean;
  setShowDimensions: (v: boolean) => void;
}

export const AssemblyViewPanel: React.FC<AssemblyViewPanelProps> = ({
  assemblyMode, setAssemblyMode, explodeAmount, setExplodeAmount, showLabels, setShowLabels, showDimensions, setShowDimensions
}) => {
  return (
    <div className="sidebar-section">
      <h3>Assembly Mode</h3>
      <button 
        className={`btn-mode ${assemblyMode ? 'active-mode' : 'inactive-mode'}`}
        onClick={() => setAssemblyMode(!assemblyMode)}
      >
        <Layers size={16} />
        {assemblyMode ? 'Reassemble' : 'Exploded View'}
      </button>

      {assemblyMode && (
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <label>Explode Distance</label>
              <span style={{ color: 'var(--text)', fontWeight: 500 }}>{explodeAmount}%</span>
            </div>
            <input 
              type="range" 
              min="0" max="100" 
              value={explodeAmount} 
              onChange={(e) => setExplodeAmount(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary)' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.78rem', cursor: 'pointer' }}>
              <input 
                type="checkbox" 
                checked={showLabels} 
                onChange={(e) => setShowLabels(e.target.checked)}
                style={{ accentColor: 'var(--primary)' }}
              />
              Show Labels
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.78rem', cursor: 'pointer' }}>
              <input 
                type="checkbox" 
                checked={showDimensions} 
                onChange={(e) => setShowDimensions(e.target.checked)}
                style={{ accentColor: 'var(--primary)' }}
              />
              Show Dimensions
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
