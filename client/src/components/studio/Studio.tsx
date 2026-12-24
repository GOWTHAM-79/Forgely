import React, { useState, useCallback, useEffect, useRef } from 'react';
import Viewer from './Viewer';
import type { Primitive } from './Viewer';
import { Sparkles, Box, BoxSelect, Menu, X, Settings, Download, Ruler, Image, Search, Scissors, Undo2, RefreshCw, Circle, Triangle, Hexagon } from 'lucide-react';
import { EditModeToolbar } from './EditModeToolbar';
import { AssemblyViewPanel } from './AssemblyViewPanel';
import { AssemblyInspector } from './AssemblyInspector';
import { ErrorBoundary } from '../common/ErrorBoundary';

export interface StudioProps {
  onBackToLanding?: () => void;
  initialAction?: 'blueprints' | 'assembly' | 'library' | 'export' | 'demo' | null;
  brandName?: string;
}

const Studio: React.FC<StudioProps> = ({ onBackToLanding, initialAction, brandName = 'Forgely' }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [primitives, setPrimitives] = useState<Primitive[]>([]);
  const [history, setHistory] = useState<Primitive[][]>([]);
  const [transformMode, setTransformMode] = useState<'translate' | 'rotate' | 'scale'>('translate');
  const [error, setError] = useState<string | null>(null);
  const [models, setModels] = useState<{name: string}[]>([]);
  const [selectedModel, setSelectedModel] = useState('gemma:2b');

  const [editMode, setEditMode] = useState(false);
  const [assemblyMode, setAssemblyMode] = useState(false);
  const [explodeAmount, setExplodeAmount] = useState(50);
  const [showLabels, setShowLabels] = useState(true);
  const [showDimensions, setShowDimensions] = useState(false);
  const [hiddenParts, setHiddenParts] = useState<Set<string>>(new Set());
  const [measurementMode, setMeasurementMode] = useState(false);
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [sketchfabQuery, setSketchfabQuery] = useState('');
  const [sketchfabResults, setSketchfabResults] = useState<any[]>([]);
  const [sketchfabLoading, setSketchfabLoading] = useState(false);
  const [sketchfabDownloading, setSketchfabDownloading] = useState<string | null>(null);
  
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const socketRef = useRef<any>(null);

  // Safe socket.io connection inside Studio only
  useEffect(() => {
    let activeSocket: any = null;
    let isMounted = true;

    import('socket.io-client').then(({ io }) => {
      if (!isMounted) return;
      activeSocket = io('http://127.0.0.1:3001', { reconnectionAttempts: 3, timeout: 5000 });
      socketRef.current = activeSocket;

      activeSocket.on('primitives-updated', (newPrimitives: Primitive[]) => {
        setPrimitives(newPrimitives);
      });
    }).catch(() => {
      console.warn('Socket.io not available, running in offline mode');
    });

    return () => {
      isMounted = false;
      if (activeSocket) {
        activeSocket.disconnect();
        socketRef.current = null;
      }
    };
  }, []);

  const saveHistory = useCallback(() => {
    setHistory(prev => [...prev.slice(-19), primitives]);
  }, [primitives]);

  const undo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory(h => h.slice(0, -1));
    setPrimitives(prev);
    setSelectedId(null);
  }, [history]);

  const syncPrimitives = useCallback((newPrimitives: Primitive[]) => {
    setPrimitives(newPrimitives);
    try {
      socketRef.current?.emit('update-primitives', newPrimitives);
    } catch {}
  }, []);

  const deleteSelected = () => {
    if (selectedId !== null) {
      saveHistory();
      syncPrimitives(primitives.filter(p => p.id !== selectedId));
      setSelectedId(null);
    }
  };

  const updateSelected = (updates: Partial<Primitive>) => {
    saveHistory();
    syncPrimitives(primitives.map(p => p.id === selectedId ? { ...p, ...updates } as Primitive : p));
  };

  const addPrimitive = (type: Primitive['type']) => {
    saveHistory();
    const newId = `manual-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newPrimitives: Primitive[] = [...primitives, { id: newId, type, position: [0, 2, 0], scale: [1, 1, 1], color: '#ffffff' }];
    syncPrimitives(newPrimitives);
    setSelectedId(newId);
  };

  const handleResetPart = () => {
    if (!selectedId) return;
    saveHistory();
    syncPrimitives(primitives.map(x => x.id === selectedId ? { ...x, position: [0, 0, 0] as [number, number, number], rotation: [0, 0, 0] as [number, number, number] } : x));
  };

  const handleDuplicatePart = () => {
    if (!selectedId) return;
    const p = primitives.find(x => x.id === selectedId);
    if (p) {
        saveHistory();
        const newId = `dup-${Date.now()}`;
        const newPrimitives: Primitive[] = [...primitives, { 
            ...p, 
            id: newId, 
            position: [p.position[0] + 0.5, p.position[1] + 0.5, p.position[2] + 0.5],
            metadata: p.metadata ? { ...p.metadata, id: newId, name: `${p.metadata.name || 'Part'} (Copy)`, type: p.metadata.type || 'part', editable: p.metadata.editable !== false } : undefined
        }];
        syncPrimitives(newPrimitives);
        setSelectedId(newId);
    }
  };

  const handleHidePart = () => {
    if (selectedId) {
        setHiddenParts(new Set(hiddenParts).add(selectedId));
        setSelectedId(null);
    }
  };

  const handleIsolatePart = () => {
    if (selectedId) {
        setHiddenParts(new Set(primitives.map(p => p.id).filter(id => id !== selectedId)));
    }
  };

  const handleShowAllParts = () => setHiddenParts(new Set());

  const handleCloneAssembly = () => {
    if (!primitives || primitives.length === 0) return;
    saveHistory();
    const cloned = primitives.map(p => ({
        ...p,
        id: `${p.id}_clone_${Date.now()}_${Math.floor(Math.random()*1000)}`,
        position: [p.position[0] + 5, p.position[1], p.position[2] + 5] as [number, number, number],
    }));
    syncPrimitives([...primitives, ...cloned]);
  };

  const handleCSGSubtract = () => {
    if (selectedId && primitives.length > 1) {
      saveHistory();
      syncPrimitives(primitives.filter(p => p.id !== selectedId));
      setSelectedId(null);
    }
  };

  const searchSketchfab = async () => {
    if (!sketchfabQuery.trim()) return;
    setSketchfabLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:3001/api/sketchfab/search?q=${encodeURIComponent(sketchfabQuery)}`);
      const data = await res.json();
      setSketchfabResults(data.models || []);
    } catch {
      console.error('Sketchfab search failed');
      setSketchfabResults([]);
    } finally {
      setSketchfabLoading(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.ctrlKey && e.key === 'z') { e.preventDefault(); undo(); }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [undo]);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await fetch('http://127.0.0.1:3001/api/models');
        const data = await response.json();
        const modelsList = data.models || [];
        setModels(modelsList);
        if (modelsList.length > 0) {
          const hasGemma = modelsList.find((m: {name: string}) => m.name.includes('gemma:2b'));
          setSelectedModel(hasGemma ? 'gemma:2b' : modelsList[0].name);
        }
      } catch {
        console.warn('Could not fetch models');
      }
    };
    fetchModels();
  }, []);

  const generateModel = async (overridePrompt?: string) => {
    const targetPrompt = (overridePrompt !== undefined ? overridePrompt : prompt).trim();
    if (!targetPrompt) return;
    setLoading(true);
    setError(null);
    try {
      try {
        const healthCheck = await fetch('http://127.0.0.1:3001/api/health');
        if (!healthCheck.ok) throw new Error('Health check failed');
      } catch {
        setError('Cannot reach server. Ensure "npm run dev" is running in the server folder.');
        setLoading(false);
        return;
      }

      const response = await fetch('http://127.0.0.1:3001/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: targetPrompt, model: selectedModel, image: imageFile }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Server error');
      }

      const data = await response.json();
      const baseId = Date.now();
      const primitivesWithIds = (data.primitives || []).map((p: any, i: number) => ({
        ...p,
        id: p.id ? String(p.id) : `gen-${baseId}-${i}`
      }));
      syncPrimitives(primitivesWithIds);
      setSelectedId(null);
      setHistory([]); 
      setEditMode(false);
      setAssemblyMode(false);
      setHiddenParts(new Set());
      setImageFile(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Connection error');
    } finally {
      setLoading(false);
    }
  };

  // Handle initialAction when entering from landing page
  useEffect(() => {
    if (!initialAction) return;
    if (initialAction === 'demo') {
      setPrompt('Quadcopter drone');
      generateModel('Quadcopter drone');
    } else if (initialAction === 'assembly') {
      setAssemblyMode(true);
      setSidebarOpen(true);
    } else if (initialAction === 'library') {
      setSidebarOpen(true);
      setSketchfabQuery('drone');
      searchSketchfab();
    } else if (initialAction === 'export') {
      window.dispatchEvent(new CustomEvent('export-model', { detail: { format: 'gltf' } }));
    } else if (initialAction === 'blueprints') {
      setSidebarOpen(true);
    }
  }, [initialAction]);

  const selectedPrimitive = selectedId ? primitives.find(p => p.id === selectedId) : null;

  return (
    <ErrorBoundary>
    <div className="app-container">
      <Viewer 
        primitives={primitives || []} 
        wireframeMode={wireframeMode}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onUpdate={updateSelected}
        transformMode={transformMode}
        onModeChange={setTransformMode}
        editMode={editMode}
        assemblyMode={assemblyMode}
        explodeAmount={explodeAmount}
        showLabels={showLabels}
        showDimensions={showDimensions}
        hiddenParts={hiddenParts}
        measurementMode={measurementMode}
      />

      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <h2>Generating 3D Assembly...</h2>
          <p>Processing geometric blueprints via AI engine</p>
        </div>
      )}

      {/* Bottom status bar */}
      <div className="ui-overlay">
        <header className="header" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {onBackToLanding && (
            <button 
              onClick={onBackToLanding} 
              className="btn-back-landing" 
              title="Return to landing page"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                fontSize: '0.78rem',
                fontWeight: 500,
                borderRadius: '999px',
                border: '1px solid var(--glass-border)',
                background: 'var(--card-bg)',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--text)';
                e.currentTarget.style.borderColor = 'var(--primary)';
                e.currentTarget.style.boxShadow = '0 0 16px var(--primary-glow)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--text-muted)';
                e.currentTarget.style.borderColor = 'var(--glass-border)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <span style={{ fontSize: '12px' }}>←</span> {brandName}
            </button>
          )}
          <h1>{brandName}</h1>
        </header>

        <div className="stats">
          {loading ? (
            <><div className="loading-spinner" /><span>Processing...</span></>
          ) : error ? (
            <span style={{ color: '#ef4444', fontSize: '0.72rem' }}>{error}</span>
          ) : (
            <>
              <Box size={13} />
              <span style={{ fontWeight: 500 }}>{primitives.length}</span>
              <span>Parts</span>
              <span style={{ color: 'var(--text-dim)', margin: '0 2px' }}>·</span>
              <button className={wireframeMode ? 'active-stat' : ''} onClick={() => setWireframeMode(!wireframeMode)}>
                 <BoxSelect size={11} /> {wireframeMode ? 'Wire' : 'Solid'}
              </button>
              <button onClick={() => window.dispatchEvent(new CustomEvent('export-model', { detail: { format: 'gltf' } }))}>
                <Download size={11} /> GLTF
              </button>
              <button onClick={() => window.dispatchEvent(new CustomEvent('export-model', { detail: { format: 'stl' } }))}>
                <Download size={11} /> STL
              </button>
            </>
          )}
        </div>
      </div>

      {/* Sidebar */}
      <div className="app-layout">
        <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} title="Toggle Sidebar">
          {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
        </button>

        <div className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
          <div className="sidebar-header">
            <h2>CAD Tools</h2>
            <Settings size={14} style={{ color: 'var(--text-dim)' }} />
          </div>

          <div className="sidebar-content">
            {/* AI Generation */}
            <div className="sidebar-section">
              <h3>AI Generation</h3>
              <div className="ai-prompt-box">
                <select className="glass-select" value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)}>
                  <option value="gemini">Forgely AI Engine</option>
                  {models.map((m) => (<option key={m.name} value={m.name}>{m.name}</option>))}
                </select>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    className="glass-input"
                    type="text"
                    placeholder="Describe a 3D model..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && generateModel()}
                  />
                  <label className={`img-upload-label ${imageFile ? 'has-image' : ''}`} title={imageFile ? 'Image attached ✓' : 'Attach reference image'}>
                    <Image size={15} />
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => setImageFile(reader.result as string);
                        reader.readAsDataURL(file);
                      }
                    }} />
                  </label>
                </div>
                <button className="btn-primary" onClick={() => generateModel()} disabled={loading || !prompt.trim()} style={{ width: '100%', justifyContent: 'center' }}>
                  {loading ? <div className="loading-spinner" /> : <><Sparkles size={14} /> Generate</>}
                </button>
              </div>
            </div>

            {/* Sketchfab */}
            <div className="sidebar-section">
              <h3>Sketchfab Assets</h3>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input 
                  className="glass-input"
                  type="text" 
                  placeholder="Search 3D models..." 
                  value={sketchfabQuery} 
                  onChange={e => setSketchfabQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && searchSketchfab()}
                />
                <button className="btn-glass" onClick={searchSketchfab} style={{ padding: '8px 10px', flexShrink: 0 }}>
                  {sketchfabLoading ? <div className="loading-spinner" /> : <Search size={14} />}
                </button>
              </div>
              {sketchfabResults.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '180px', overflowY: 'auto' }}>
                  {sketchfabResults.map((sm, i) => (
                    <button key={i} className="sketchfab-result" disabled={sketchfabDownloading === sm.uid} onClick={async () => {
                        setSketchfabDownloading(sm.uid);
                        try {
                          // Download model via server (extracts ZIP, serves locally)
                          const res = await fetch(`http://127.0.0.1:3001/api/sketchfab/download/${sm.uid}`);
                          const data = await res.json();
                          if (data.success && data.url) {
                            const newId = `mesh-${Date.now()}`;
                            const newPrim: Primitive = {
                              id: newId, type: 'mesh' as const, url: data.url,
                              position: [0, 0, 0], scale: [1, 1, 1], color: '#ffffff',
                              metadata: {
                                id: newId, name: sm.name || 'Sketchfab Model',
                                type: 'mesh', materialName: 'Imported',
                                editable: true,
                                assembly: { group: 'Imported', explodeDirection: [0, 1, 0], explodeDistance: 2, isInternal: false, assemblyOrder: 0 }
                              }
                            };
                            syncPrimitives([...primitives, newPrim]);
                            setSelectedId(newId);
                            setEditMode(true);
                          } else {
                            setError('Failed to download model: ' + (data.error || 'Unknown error'));
                          }
                        } catch {
                          setError('Download failed. Check server connection.');
                        } finally {
                          setSketchfabDownloading(null);
                        }
                    }}>
                      {sketchfabDownloading === sm.uid ? (
                        <><div className="loading-spinner" style={{ width: 12, height: 12 }} /> Downloading...</>
                      ) : (
                        <><span style={{ marginRight: '6px', opacity: 0.5 }}>📦</span>{sm.name || 'Untitled Model'}</>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="section-divider" />

            {/* Quick Tools */}
            <div className="sidebar-section">
              <h3>Quick Tools</h3>
              <div className="tool-grid">
                <button className="tool-btn" onClick={() => addPrimitive('box')} title="Add Box"><Box size={15} /><span>Box</span></button>
                <button className="tool-btn" onClick={() => addPrimitive('sphere')} title="Add Sphere"><Circle size={15} /><span>Sphere</span></button>
                <button className="tool-btn" onClick={() => addPrimitive('cylinder')} title="Add Cylinder"><Hexagon size={15} /><span>Cylinder</span></button>
                <button className="tool-btn" onClick={() => addPrimitive('cone')} title="Add Cone"><Triangle size={15} /><span>Cone</span></button>
                <button className={`tool-btn ${measurementMode ? 'active' : ''}`} onClick={() => setMeasurementMode(!measurementMode)} title="Measure Distance"><Ruler size={15} /><span>Measure</span></button>
                <button className="tool-btn" onClick={undo} disabled={history.length === 0} title="Undo (Ctrl+Z)"><Undo2 size={15} /><span>Undo</span></button>
                <button className="tool-btn" onClick={handleCSGSubtract} disabled={!selectedId || primitives.length <= 1} title="CSG Subtract"><Scissors size={15} /><span>Subtract</span></button>
                <button className="tool-btn" onClick={() => syncPrimitives(primitives)} title="Sync"><RefreshCw size={15} /><span>Sync</span></button>
              </div>
            </div>

            <div className="section-divider" />

            {/* Assembly Mode */}
            <AssemblyViewPanel 
              assemblyMode={assemblyMode} setAssemblyMode={setAssemblyMode}
              explodeAmount={explodeAmount} setExplodeAmount={setExplodeAmount}
              showLabels={showLabels} setShowLabels={setShowLabels}
              showDimensions={showDimensions} setShowDimensions={setShowDimensions}
            />

            {assemblyMode && (
              <AssemblyInspector primitives={primitives} selectedId={selectedId} onSelect={setSelectedId} />
            )}

            <div className="section-divider" />

            {/* Edit Mode */}
            <EditModeToolbar 
              editMode={editMode} setEditMode={setEditMode}
              transformMode={transformMode} setTransformMode={setTransformMode}
              selectedId={selectedId} onResetPart={handleResetPart}
              onDuplicatePart={handleDuplicatePart} onDeletePart={deleteSelected}
              onHidePart={handleHidePart} onIsolatePart={handleIsolatePart}
              onShowAllParts={handleShowAllParts} onCloneAssembly={handleCloneAssembly}
            />

            {/* Part Inspector */}
            {selectedPrimitive && !assemblyMode && (
              <div className="sidebar-section">
                <h3>Part Inspector</h3>
                <div className="glass-panel">
                  <div style={{ marginBottom: '10px', paddingBottom: '8px', borderBottom: '1px solid var(--glass-border)' }}>
                    <h4 style={{ margin: '0 0 3px 0', color: 'var(--text)', fontSize: '0.85rem', fontWeight: 600 }}>
                      {selectedPrimitive.metadata?.name || 'Selected Part'}
                    </h4>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      Type: <span style={{ color: 'var(--accent)' }}>
                        {selectedPrimitive.type === 'mesh' ? 'Imported Model' : selectedPrimitive.type}
                      </span>
                      {selectedPrimitive.metadata?.materialName && (
                        <> · Material: <span style={{ color: 'var(--accent)' }}>{selectedPrimitive.metadata.materialName}</span></>
                      )}
                    </div>
                  </div>

                  {/* Transform Controls */}
                  <div className="prop-group">
                    <label>Position X</label>
                    <input type="range" min="-10" max="10" step="0.1" value={selectedPrimitive.position[0]}
                      onChange={(e) => updateSelected({ position: [parseFloat(e.target.value), selectedPrimitive.position[1], selectedPrimitive.position[2]] })} />
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{selectedPrimitive.position[0].toFixed(1)}</span>
                  </div>
                  <div className="prop-group">
                    <label>Position Y</label>
                    <input type="range" min="-10" max="10" step="0.1" value={selectedPrimitive.position[1]}
                      onChange={(e) => updateSelected({ position: [selectedPrimitive.position[0], parseFloat(e.target.value), selectedPrimitive.position[2]] })} />
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{selectedPrimitive.position[1].toFixed(1)}</span>
                  </div>
                  <div className="prop-group">
                    <label>Position Z</label>
                    <input type="range" min="-10" max="10" step="0.1" value={selectedPrimitive.position[2]}
                      onChange={(e) => updateSelected({ position: [selectedPrimitive.position[0], selectedPrimitive.position[1], parseFloat(e.target.value)] })} />
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{selectedPrimitive.position[2].toFixed(1)}</span>
                  </div>

                  <div style={{ height: '1px', background: 'var(--glass-border)', margin: '8px 0' }} />

                  <div className="prop-group">
                    <label>Scale</label>
                    <input type="range" min="0.1" max="5" step="0.1" value={selectedPrimitive.scale[0]}
                      onChange={(e) => { const s = parseFloat(e.target.value); updateSelected({ scale: [s, s, s] }); }} />
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{selectedPrimitive.scale[0].toFixed(1)}x</span>
                  </div>

                  <div className="prop-group">
                    <label>Rotation Y</label>
                    <input type="range" min="0" max="6.28" step="0.1" value={(selectedPrimitive.rotation || [0,0,0])[1]}
                      onChange={(e) => updateSelected({ rotation: [(selectedPrimitive.rotation || [0,0,0])[0], parseFloat(e.target.value), (selectedPrimitive.rotation || [0,0,0])[2]] })} />
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{((selectedPrimitive.rotation || [0,0,0])[1] * 180 / Math.PI).toFixed(0)}°</span>
                  </div>

                  {selectedPrimitive.type !== 'mesh' && (
                    <>
                      <div style={{ height: '1px', background: 'var(--glass-border)', margin: '8px 0' }} />
                      <div className="prop-group">
                        <label>Color</label>
                        <input type="color" value={selectedPrimitive.color || '#ffffff'} onChange={(e) => updateSelected({ color: e.target.value })} />
                      </div>
                      <div className="prop-group">
                        <label>Metalness — {(selectedPrimitive.metalness ?? 0.4).toFixed(2)}</label>
                        <input type="range" min="0" max="1" step="0.05" value={selectedPrimitive.metalness ?? 0.4} onChange={(e) => updateSelected({ metalness: parseFloat(e.target.value) })} />
                      </div>
                      <div className="prop-group">
                        <label>Roughness — {(selectedPrimitive.roughness ?? 0.3).toFixed(2)}</label>
                        <input type="range" min="0" max="1" step="0.05" value={selectedPrimitive.roughness ?? 0.3} onChange={(e) => updateSelected({ roughness: parseFloat(e.target.value) })} />
                      </div>
                      <div className="prop-group">
                        <label>Shape</label>
                        <select className="glass-select" value={selectedPrimitive.type} onChange={(e) => updateSelected({ type: e.target.value as Primitive['type'] })}>
                          <option value="box">Box</option>
                          <option value="sphere">Sphere</option>
                          <option value="cylinder">Cylinder</option>
                          <option value="cone">Cone</option>
                          <option value="torus">Torus</option>
                        </select>
                      </div>
                    </>
                  )}

                  {/* Action buttons */}
                  <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                    <button className="btn-glass" style={{ flex: 1, fontSize: '0.72rem' }} onClick={handleDuplicatePart}>Duplicate</button>
                    <button className="btn-glass" style={{ flex: 1, fontSize: '0.72rem' }} onClick={handleResetPart}>Reset Pos</button>
                    <button className="btn-glass" style={{ flex: 1, fontSize: '0.72rem', color: '#ef4444' }} onClick={deleteSelected}>Delete</button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
    </ErrorBoundary>
  );
};

export default Studio;
