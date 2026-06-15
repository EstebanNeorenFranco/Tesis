'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Link from 'next/link';
import * as XLSX from 'xlsx';
import Sidebar from '@/components/Sidebar'; 

// ==========================================
// GRID CONFIGURATION
// ==========================================
const COL_WIDTH = 100; 
const ROW_HEIGHT = 100; 
const GAP = 10;        

// ==========================================
// MARKETPLACE CATALOG DATA
// ==========================================
const MARKETPLACE_CATALOG = [
  { href: '/dashboard/analytics', label: 'Global Analytics', desc: 'Real-time conversion tracking and metrics.' },
  { href: '/dashboard/sales-feed', label: 'Live Sales Feed', desc: 'Streaming feed of recent incoming orders.' },
  { href: '/dashboard/stock-alert', label: 'Inventory Monitor', desc: 'Automated warnings for low-stock SKUs.' },
  { href: '/dashboard/crm-summary', label: 'CRM Insights', desc: 'Overview of active customer leads.' },
];

// ==========================================
// W3C COMPLIANT SVG ICONS
// ==========================================
const FileIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-zinc-400">
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <path d="M10 9H8" />
    <path d="M16 13H8" />
    <path d="M16 17H8" />
  </svg>
);

const UploadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-zinc-400 mb-2">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" x2="12" y1="3" y2="15" />
  </svg>
);

const AttachmentIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
    <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
);

const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-zinc-400">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

// ==========================================
// ALGORITHMS & UTILS
// ==========================================
const avoidOverlap = (widgets, activeId) => {
  const sorted = [...widgets].sort((a, b) => a.y - b.y);
  
  for (let i = 0; i < sorted.length; i++) {
    for (let j = 0; j < sorted.length; j++) {
      if (i === j) continue;

      const w1 = sorted[i];
      const w2 = sorted[j];

      const isOverlapping = w1.x < w2.x + w2.w && w1.x + w1.w > w2.x && w1.y < w2.y + w2.h && w1.y + w1.h > w2.y;

      if (isOverlapping) {
        const target = w2.id === activeId ? w1 : w2;
        const reference = w2.id === activeId ? w2 : w1;
        target.y = reference.y + reference.h;
      }
    }
  }
  return sorted;
};

// ==========================================
// WIDGET COMPONENT
// ==========================================
function MinimalPremiumWidget({ widget, isActive, onInteraction, onRemove }) {
  const handlePointerDown = (e, mode) => {
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    
    const startPx = {
      left: widget.x * (COL_WIDTH + GAP),
      top: widget.y * (ROW_HEIGHT + GAP),
      width: widget.w * COL_WIDTH + (widget.w - 1) * GAP,
      height: widget.h * ROW_HEIGHT + (widget.h - 1) * GAP,
    };

    document.body.style.cursor = mode === 'move' ? 'grabbing' : `${mode}-resize`;

    const handlePointerMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      let px = {
        left: startPx.left + (mode === 'move' ? deltaX : 0),
        top: startPx.top + (mode === 'move' ? deltaY : 0),
        width: startPx.width + (mode !== 'move' && mode.includes('e') ? deltaX : 0),
        height: startPx.height + (mode !== 'move' && mode.includes('s') ? deltaY : 0),
      };

      let grid = {
        x: mode === 'move' ? Math.max(0, Math.round(px.left / (COL_WIDTH + GAP))) : widget.x,
        y: mode === 'move' ? Math.max(0, Math.round(px.top / (ROW_HEIGHT + GAP))) : widget.y,
        w: mode !== 'move' && mode.includes('e') ? Math.max(1, Math.round((px.width + GAP) / (COL_WIDTH + GAP))) : widget.w,
        h: mode !== 'move' && mode.includes('s') ? Math.max(1, Math.round((px.height + GAP) / (ROW_HEIGHT + GAP))) : widget.h,
      };

      onInteraction(widget.id, grid, px, false);
    };

    const handlePointerUp = () => {
      document.body.style.cursor = 'default';
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      onInteraction(widget.id, null, null, true);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const style = {
    position: 'absolute',
    left: `${isActive && widget.pxLeft !== undefined ? widget.pxLeft : widget.x * (COL_WIDTH + GAP)}px`,
    top: `${isActive && widget.pxTop !== undefined ? widget.pxTop : widget.y * (ROW_HEIGHT + GAP)}px`,
    width: `${isActive && widget.pxWidth !== undefined ? widget.pxWidth : widget.w * COL_WIDTH + (widget.w - 1) * GAP}px`,
    height: `${isActive && widget.pxHeight !== undefined ? widget.pxHeight : widget.h * ROW_HEIGHT + (widget.h - 1) * GAP}px`,
    transition: isActive ? 'none' : 'left 0.2s cubic-bezier(0.16, 1, 0.3, 1), top 0.2s cubic-bezier(0.16, 1, 0.3, 1), width 0.15s ease, height 0.15s ease',
    zIndex: isActive ? 50 : 10,
  };

  return (
    <div style={style} className="bg-white border border-zinc-200 shadow-sm rounded-xl flex flex-col justify-between group overflow-hidden">
      <div onPointerDown={(e) => handlePointerDown(e, 'move')} className="w-full h-full flex flex-col p-4 cursor-grab active:cursor-grabbing select-none">
        <div className="flex justify-between items-start">
          <h3 className="text-xs font-semibold text-zinc-700 tracking-tight truncate pr-4">{widget.feature.label}</h3>
          <button
            onClick={(e) => { e.stopPropagation(); onRemove(widget.id); }}
            className="text-zinc-400 hover:text-zinc-900 text-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 w-full bg-zinc-50/50 border border-zinc-100 rounded-lg mt-2 p-2 flex flex-col justify-center items-center">
          {widget.feature.href === '/dashboard/analytics' ? (
            <div className="text-center">
              <span className="text-base font-bold text-zinc-900">1,482</span>
              <p className="text-[9px] text-emerald-600 font-medium">▲ +14.2%</p>
            </div>
          ) : (
            <span className="text-[10px] text-zinc-400 font-mono">{widget.feature.label}</span>
          )}
        </div>

        <div className="mt-1 flex justify-between items-center text-[9px] text-zinc-400 font-mono">
          <span className="opacity-60">{widget.w}x{widget.h}</span>
          <Link href={widget.feature.href} className="hover:text-zinc-900 transition-colors cursor-pointer">
            View →
          </Link>
        </div>
      </div>

      <div onPointerDown={(e) => handlePointerDown(e, 'e')} className="absolute top-0 right-0 w-1.5 h-full cursor-e-resize" />
      <div onPointerDown={(e) => handlePointerDown(e, 's')} className="absolute bottom-0 left-0 w-full h-1.5 cursor-s-resize" />
      <div onPointerDown={(e) => handlePointerDown(e, 'se')} className="absolute bottom-0 right-0 w-3 h-3 cursor-se-resize z-20" />
    </div>
  );
}

// ==========================================
// MAIN PAGE COMPONENT
// ==========================================
// 💡 Recibimos 'user' directamente como prop para heredar el estado real de la sesión
export default function DashboardPage({ user }) {
  const [widgets, setWidgets] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // UI States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMarketplaceOpen, setIsMarketplaceOpen] = useState(false); 
  const [searchQuery, setSearchQuery] = useState(''); 
  
  const [dragActive, setDragActive] = useState(false);
  const [fileData, setFileData] = useState(null);
  const [fileName, setFileName] = useState('');
  const [dataType, setDataType] = useState('sales'); 
  const [importLoading, setImportLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // ==========================================
  // LIFECYCLE & PERSISTENCE
  // ==========================================
  useEffect(() => {
    const savedLayout = localStorage.getItem('optimized_premium_layout');
    if (savedLayout) setWidgets(JSON.parse(savedLayout));
    setLoading(false);
  }, []);

  const saveLayout = useCallback((currentWidgets) => {
    const clean = currentWidgets.map(({ pxLeft, pxTop, pxWidth, pxHeight, ...rest }) => rest);
    localStorage.setItem('optimized_premium_layout', JSON.stringify(clean));
  }, []);

  // ==========================================
  // MARKETPLACE HANDLERS
  // ==========================================
  const handleAddFromMarketplace = useCallback((catalogItem) => {
    setWidgets((prevWidgets) => {
      if (prevWidgets.some(w => w.feature.href === catalogItem.href)) {
        return prevWidgets; 
      }

      const newWidget = {
        id: `widget-${Date.now()}`,
        feature: {
          label: catalogItem.label,
          href: catalogItem.href
        },
        x: 0, 
        y: 0, 
        w: 2,
        h: 2,
      };

      const finalLayout = avoidOverlap([newWidget, ...prevWidgets], newWidget.id);
      saveLayout(finalLayout);
      return finalLayout;
    });

    setIsMarketplaceOpen(false);
    setSearchQuery('');
  }, [saveLayout]);

  const filteredCatalog = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return MARKETPLACE_CATALOG;
    return MARKETPLACE_CATALOG.filter(item => 
      item.label.toLowerCase().includes(query) ||
      item.desc.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  // ==========================================
  // FILE PROCESSING & UPLOAD HANDLERS
  // ==========================================
  const processFile = (file) => {
    if (!file) return;
    setImportLoading(true);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const json = XLSX.utils.sheet_to_json(worksheet);
      
      setFileData({
        headers: Object.keys(json[0] || {}),
        rows: json.slice(0, 4),
        totalRows: json.length,
        fullData: json
      });
      setImportLoading(false);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleConfirmImport = async () => {
    if (!fileData) return;
    setImportLoading(true);
  
    try {
      const response = await fetch('http://localhost:3000/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          fileName: fileName, 
          dataType: dataType, 
          data: fileData.fullData 
        }),
      });
  
      const result = await response.json();
  
      if (result.success) {
        localStorage.setItem(`business_data_${dataType}`, JSON.stringify(fileData.fullData));
        setIsModalOpen(false);
        setFileData(null);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 4000);
      } else {
        alert(`⚠️ API Error: ${result.error}`);
      }
    } catch (error) {
      console.error("Network error:", error);
      alert("💥 Connection error: Could not reach endpoint.");
    } finally {
      setImportLoading(false);
    }
  };

  // ==========================================
  // DRAG & DROP CANVAS HANDLERS
  // ==========================================
  const handleSidebarDrop = (e) => {
    e.preventDefault();
    const data = e.dataTransfer.getData("text/plain");
    if (!data) return;

    const draggedFeature = JSON.parse(data);
    if (widgets.some(w => w.feature.href === draggedFeature.href)) return;

    const bounds = canvasRef.current.getBoundingClientRect();
    const dropX = e.clientX - bounds.left + canvasRef.current.scrollLeft;
    const dropY = e.clientY - bounds.top + canvasRef.current.scrollTop;

    const newWidget = {
      id: `widget-${Date.now()}`,
      feature: draggedFeature,
      x: Math.max(0, Math.floor(dropX / (COL_WIDTH + GAP))),
      y: Math.max(0, Math.floor(dropY / (ROW_HEIGHT + GAP))),
      w: 2,
      h: 2,
    };

    const finalLayout = avoidOverlap([...widgets, newWidget], newWidget.id);
    setWidgets(finalLayout);
    saveLayout(finalLayout);
  };

  const handleWidgetInteraction = useCallback((id, gridCoords, pxCoords, isFinished) => {
    if (isFinished) {
      setActiveId(null);
      setWidgets((prev) => {
        const settledWidgets = prev.map(w => 
          w.id === id ? { ...w, pxLeft: undefined, pxTop: undefined, pxWidth: undefined, pxHeight: undefined } : w
        );
        saveLayout(settledWidgets);
        return settledWidgets;
      });
      return;
    }

    setActiveId(id);

    setWidgets((prev) => {
      const updated = prev.map(w => {
        if (w.id === id) {
          return {
            ...w,
            ...gridCoords,
            pxLeft: pxCoords.left,
            pxTop: pxCoords.top,
            pxWidth: pxCoords.width,
            pxHeight: pxCoords.height,
          };
        }
        return w;
      });
      return avoidOverlap(updated, id);
    });
  }, [saveLayout]);

  const removeWidget = useCallback((id) => {
    setWidgets((prev) => {
      const updated = prev.filter(w => w.id !== id);
      saveLayout(updated);
      return updated;
    });
  }, [saveLayout]);

  const activeWidget = useMemo(() => widgets.find(w => w.id === activeId), [widgets, activeId]);

  if (loading) return <div className="p-8 text-xs text-zinc-400">Loading...</div>;

  // ==========================================
  // RENDER INTERFACE
  // ==========================================
  return (
    <div className="flex flex-row w-full h-dvh overflow-hidden">
    
      {/* SIDEBAR (Conectado directamente a la prop de sesión auténtica) */}
      <Sidebar user={user} onOpenMarketplace={() => setIsMarketplaceOpen(true)} />

      <div className="flex-1 h-[calc(100vh-2rem)] max-h-[calc(100vh-2rem)] overflow-hidden bg-zinc-50 text-zinc-900 p-6 flex flex-col rounded-2xl border border-zinc-200/40 shadow-sm m-4 relative">
        
        {/* CANVAS VIEW */}
        <div
          ref={canvasRef}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleSidebarDrop}
          className="flex-1 overflow-auto rounded-xl relative p-4"
          style={{
            backgroundImage: 'radial-gradient(#e4e4e7 1.2px, transparent 1.2px)',
            backgroundSize: `${COL_WIDTH + GAP}px ${ROW_HEIGHT + GAP}px`,
          }}
        >
          {activeId && activeWidget && (
            <div
              style={{
                position: 'absolute',
                left: `${activeWidget.x * (COL_WIDTH + GAP)}px`,
                top: `${activeWidget.y * (ROW_HEIGHT + GAP)}px`,
                width: `${activeWidget.w * COL_WIDTH + (activeWidget.w - 1) * GAP}px`,
                height: `${activeWidget.h * ROW_HEIGHT + (activeWidget.h - 1) * GAP}px`,
                transition: 'left 0.12s ease-out, top 0.12s ease-out, width 0.1s ease, height 0.1s ease',
              }}
              className="bg-zinc-200/40 border border-zinc-300 border-dashed rounded-xl pointer-events-none z-0"
            />
          )}

          {widgets.length > 0 ? (
            widgets.map(widget => (
              <MinimalPremiumWidget
                key={widget.id}
                widget={widget}
                isActive={widget.id === activeId}
                onInteraction={handleWidgetInteraction}
                onRemove={removeWidget}
              />
            ))
          ) : (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
              <p className="text-xs text-zinc-400 font-medium">Drag components here to design layout.</p>
            </div>
          )}
        </div>

        {/* FOOTER BAR */}
        <div className="mt-4 pt-3 border-t border-zinc-100 flex justify-between items-center select-none">
          <p className="text-[10px] text-zinc-400 font-mono">Environment v1.0</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            <AttachmentIcon />
            <span>Import Data</span>
          </button>
        </div>

        {/* MODAL COMPONENT MARKETPLACE */}
        {isMarketplaceOpen && (
          <div className="absolute inset-0 bg-zinc-950/20 backdrop-blur-[2px] z-50 flex items-center justify-center p-6 animate-fade-in">
            <div className="bg-white border border-zinc-200 shadow-xl rounded-2xl w-full max-w-xl p-5 flex flex-col gap-4 relative max-h-[85vh]">
              
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-sm font-bold text-zinc-800">Component Marketplace</h3>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Select a micro-frontend to inject into your viewport.</p>
                </div>
                <button 
                  onClick={() => { setIsMarketplaceOpen(false); setSearchQuery(''); }}
                  className="text-zinc-400 hover:text-zinc-900 text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* SEARCH BAR */}
              <div className="relative flex items-center">
                <div className="absolute left-3 pointer-events-none">
                  <SearchIcon />
                </div>
                <input 
                  type="text"
                  placeholder="Search components..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-9 pr-4 py-2 text-xs font-medium text-zinc-700 outline-none focus:border-zinc-400 transition-colors"
                />
              </div>

              {/* LISTA DEL CATALOGO */}
              <div className="overflow-y-auto flex flex-col gap-2 pr-1 custom-scrollbar">
                {filteredCatalog.length > 0 ? (
                  filteredCatalog.map((item) => {
                    const isAdded = widgets.some(w => w.feature.href === item.href);
                    return (
                      <div 
                        key={item.href} 
                        className="p-3 border border-zinc-100 rounded-xl flex items-center justify-between hover:bg-zinc-50/60 transition-colors"
                      >
                        <div className="flex flex-col gap-0.5 max-w-[75%]">
                          <span className="text-xs font-semibold text-zinc-800">{item.label}</span>
                          <span className="text-[10px] text-zinc-400 leading-normal truncate">{item.desc}</span>
                        </div>
                        <button
                          onClick={() => handleAddFromMarketplace(item)}
                          disabled={isAdded}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                            isAdded 
                              ? "bg-zinc-100 text-zinc-400 cursor-not-allowed" 
                              : "bg-zinc-900 text-white hover:bg-zinc-800 shadow-sm cursor-pointer"
                          }`}
                        >
                          {isAdded ? 'Added' : 'Install'}
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-[11px] text-zinc-400 text-center py-6">No components match your query.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* INTERACTIVE IMPORT MODAL */}
        {isModalOpen && (
          <div className="absolute inset-0 bg-zinc-950/20 backdrop-blur-[2px] z-50 flex items-center justify-center p-6 animate-fade-in">
            <div className="bg-white border border-zinc-200 shadow-xl rounded-2xl w-full max-w-xl p-5 flex flex-col gap-4 relative">
              
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-sm font-bold text-zinc-800">Connect Database (Excel)</h3>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Data syncs directly with server instance.</p>
                </div>
                <button 
                  onClick={() => { setIsModalOpen(false); setFileData(null); }}
                  className="text-zinc-400 hover:text-zinc-900 text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 font-mono">Dataset Type</label>
                <select 
                  value={dataType} 
                  onChange={(e) => setDataType(e.target.value)}
                  className="bg-zinc-50 border border-zinc-200 rounded-xl p-2 text-xs font-medium text-zinc-700 outline-none focus:border-zinc-400 cursor-pointer"
                >
                  <option value="sales">📈 Sales / Billing Report</option>
                  <option value="stock">📦 Inventory / Product Stock</option>
                  <option value="customers">👥 Customer Base</option>
                </select>
              </div>

              {!fileData ? (
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current.click()}
                  className={`border border-dashed rounded-xl p-8 text-center flex flex-col items-center justify-center cursor-pointer transition-colors ${
                    dragActive ? "border-zinc-900 bg-zinc-50" : "border-zinc-200 hover:border-zinc-300"
                  }`}
                >
                  <input  
                    ref={fileInputRef} 
                    type="file" 
                    accept=".xlsx, .xls, .csv" 
                    className="hidden" 
                    onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])} 
                  />
                  <UploadIcon />
                  {importLoading ? (
                    <p className="text-[11px] font-medium text-zinc-500 animate-pulse">Parsing rows...</p>
                  ) : (
                    <p className="text-[11px] text-zinc-500 font-medium">
                      Drag report here or <span className="text-zinc-900 underline">browse</span>
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="bg-zinc-50 border border-zinc-100 rounded-xl p-3 flex justify-between items-center">
                    <div className="flex items-center gap-2 truncate max-w-[280px]">
                      <FileIcon />
                      <span className="text-[11px] font-mono text-zinc-600 truncate">{fileName}</span>
                    </div>
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                      {fileData.totalRows} records parsed
                    </span>
                  </div>
                  
                  <div className="overflow-x-auto border border-zinc-100 rounded-lg max-h-[140px]">
                    <table className="w-full text-left border-collapse text-[11px]">
                      <thead>
                        <tr className="bg-zinc-50 border-b border-zinc-100 font-mono text-zinc-400">
                          {fileData.headers.slice(0, 4).map(h => <th key={h} className="p-2 font-bold uppercase">{h}</th>)}
                        </tr>
                      </thead>
                      <tbody className="text-zinc-600">
                        {fileData.rows.map((row, i) => (
                          <tr key={i} className="border-b border-zinc-50 last:border-0">
                            {fileData.headers.slice(0, 4).map(h => <td key={h} className="p-2 truncate max-w-[100px]">{String(row[h] ?? '')}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button 
                      onClick={() => setFileData(null)}
                      className="px-3 py-1.5 text-zinc-500 hover:text-zinc-900 text-xs font-medium cursor-pointer"
                    >
                      Change file
                    </button>
                    <button 
                      onClick={handleConfirmImport}
                      disabled={importLoading}
                      className="px-3 py-1.5 bg-zinc-900 text-white text-xs font-semibold rounded-xl hover:bg-zinc-800 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      {importLoading ? 'Saving...' : 'Upload →'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* FLOATING SUCCESS TOAST */}
        {showToast && (
          <div className="absolute bottom-16 right-6 bg-zinc-900 text-white px-3.5 py-2 rounded-xl shadow-xl flex items-center gap-2 border border-zinc-800 animate-slide-in text-xs font-medium z-50">
            <span className="text-emerald-400">✓</span>
            <span className="tracking-tight text-zinc-200">Data linked successfully</span>
          </div>
        )}

      </div>
    </div>
  );
}