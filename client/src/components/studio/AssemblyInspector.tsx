import React from 'react';
import type { Primitive } from './Viewer';

interface AssemblyInspectorProps {
  primitives: Primitive[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export const AssemblyInspector: React.FC<AssemblyInspectorProps> = ({ primitives, selectedId, onSelect }) => {
  const selectedPart = primitives.find(p => p.id === selectedId);

  // Group by assembly group
  const groups = primitives.reduce((acc, p) => {
    const groupName = p.metadata?.assembly?.group || 'Default';
    if (!acc[groupName]) acc[groupName] = [];
    acc[groupName].push(p);
    return acc;
  }, {} as Record<string, Primitive[]>);

  return (
    <div className="sidebar-section">
      <h3>Assembly Inspector</h3>
      
      <div className="glass-panel" style={{ fontSize: '0.8rem' }}>
        <p style={{ color: 'var(--text-muted)', marginBottom: '10px' }}>Total Parts: <span style={{ color: 'var(--text)', fontWeight: 500 }}>{primitives.length}</span></p>
        
        {selectedPart && (
          <div style={{ background: 'rgba(99, 102, 241, 0.08)', padding: '10px', borderRadius: '8px', marginBottom: '10px', border: '1px solid rgba(99, 102, 241, 0.15)' }}>
            <h4 style={{ margin: '0 0 8px 0', color: 'var(--text)', fontSize: '0.82rem' }}>{selectedPart.metadata?.name || selectedPart.id}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', color: 'var(--text-muted)', fontSize: '0.72rem' }}>
              <span>Type:</span> <span style={{ color: 'var(--text)' }}>{selectedPart.type}</span>
              <span>Group:</span> <span style={{ color: 'var(--text)' }}>{selectedPart.metadata?.assembly?.group || 'N/A'}</span>
              <span>Material:</span> <span style={{ color: 'var(--accent)' }}>{selectedPart.metadata?.materialName || 'Standard'}</span>
            </div>
          </div>
        )}

        <div>
          <h4 style={{ margin: '0 0 8px 0', color: 'var(--text-dim)', fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>Part Tree</h4>
          <div style={{ maxHeight: '160px', overflowY: 'auto', paddingRight: '4px' }}>
            {Object.entries(groups).map(([groupName, parts]) => (
              <div key={groupName} style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, color: 'var(--primary-hover)', marginBottom: '4px', fontSize: '0.75rem' }}>{groupName}</div>
                {parts.map(p => (
                  <div 
                    key={p.id}
                    onClick={() => onSelect(p.id)}
                    style={{ 
                      padding: '4px 8px', 
                      marginLeft: '8px', 
                      cursor: 'pointer',
                      background: selectedId === p.id ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                      color: selectedId === p.id ? 'var(--text)' : 'var(--text-muted)',
                      borderRadius: '4px',
                      borderLeft: selectedId === p.id ? '2px solid var(--primary)' : '2px solid transparent',
                      transition: 'all 0.15s ease',
                      fontSize: '0.75rem'
                    }}
                  >
                    {p.metadata?.name || p.id}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
