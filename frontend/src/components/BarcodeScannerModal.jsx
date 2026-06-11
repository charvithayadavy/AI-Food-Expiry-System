import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X, Camera, Keyboard } from 'lucide-react';
import GlassCard from './GlassCard';

// Predefined mock database of barcodes to make the demo incredibly smooth!
const MOCK_BARCODES = {
  '012000042431': { name: 'Diet Pepsi', category: 'Beverages', storageCondition: 'Fridge' },
  '049000028904': { name: 'Coca Cola', category: 'Beverages', storageCondition: 'Fridge' },
  '078742229158': { name: 'Great Value Whole Milk', category: 'Dairy', storageCondition: 'Fridge' },
  '021000612239': { name: 'Kraft Macaroni & Cheese', category: 'Snacks', storageCondition: 'Pantry' },
  '041220790890': { name: 'Fresh Gala Apples', category: 'Fruits', storageCondition: 'Pantry' },
  '076135003607': { name: 'Canned Tomato Soup', category: 'Others', storageCondition: 'Pantry' }
};

const BarcodeScannerModal = ({ isOpen, onClose, onScanSuccess }) => {
  const [useCamera, setUseCamera] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const scannerRef = useRef(null);

  useEffect(() => {
    if (isOpen && useCamera) {
      // Initialize the scanner after the DOM element is rendered
      setTimeout(() => {
        const scanner = new Html5QrcodeScanner(
          "reader",
          { fps: 10, qrbox: { width: 250, height: 250 } },
          /* verbose= */ false
        );

        scanner.render(
          (decodedText) => {
            handleScanSuccess(decodedText);
            scanner.clear();
          },
          (error) => {
            // Quietly ignore scan failures (they happen constantly during active scanning)
          }
        );

        scannerRef.current = scanner;
      }, 300);
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Error clearing scanner", err));
        scannerRef.current = null;
      }
    };
  }, [isOpen, useCamera]);

  if (!isOpen) return null;

  const handleScanSuccess = (barcode) => {
    const cleanBarcode = barcode.trim();
    const mockMatch = MOCK_BARCODES[cleanBarcode];

    if (mockMatch) {
      onScanSuccess({
        name: mockMatch.name,
        category: mockMatch.category,
        storageCondition: mockMatch.storageCondition,
        barcode: cleanBarcode
      });
      onClose();
    } else {
      // Fallback if not in mock DB: autofill name with "Scanned Item" and let them edit
      onScanSuccess({
        name: `Scanned Product (${cleanBarcode})`,
        category: 'Others',
        storageCondition: 'Pantry',
        barcode: cleanBarcode
      });
      onClose();
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualBarcode) {
      setErrorMsg('Please enter a barcode number.');
      return;
    }
    handleScanSuccess(manualBarcode);
  };

  const selectMockBarcode = (code) => {
    setManualBarcode(code);
    handleScanSuccess(code);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <GlassCard className="w-full max-w-md relative overflow-hidden">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
        >
          <X className="h-6 w-6" />
        </button>

        <h3 className="text-xl font-bold mb-4 text-slate-800 dark:text-white">Scan Barcode</h3>

        <div className="flex border-b border-slate-200 dark:border-slate-800 mb-4">
          <button
            onClick={() => setUseCamera(false)}
            className={`flex-1 pb-2 font-medium text-sm flex items-center justify-center gap-2 ${
              !useCamera 
                ? 'border-b-2 border-emerald-500 text-emerald-600 dark:text-emerald-400' 
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Keyboard className="h-4 w-4" />
            Manual / Demo Codes
          </button>
          <button
            onClick={() => setUseCamera(true)}
            className={`flex-1 pb-2 font-medium text-sm flex items-center justify-center gap-2 ${
              useCamera 
                ? 'border-b-2 border-emerald-500 text-emerald-600 dark:text-emerald-400' 
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Camera className="h-4 w-4" />
            Use Camera
          </button>
        </div>

        {!useCamera ? (
          <div>
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Enter Barcode / UPC</label>
                <input 
                  type="text" 
                  value={manualBarcode}
                  onChange={(e) => setManualBarcode(e.target.value)}
                  placeholder="e.g. 078742229158" 
                  className="w-full glass-input"
                />
                {errorMsg && <p className="text-xs text-rose-500 mt-1">{errorMsg}</p>}
              </div>

              <button type="submit" className="w-full glass-btn-primary">
                Add Item by Barcode
              </button>
            </form>

            <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Or test with demo barcodes:</span>
              <div className="mt-2 grid grid-cols-1 gap-2 max-h-40 overflow-y-auto pr-1">
                {Object.entries(MOCK_BARCODES).map(([code, item]) => (
                  <button
                    key={code}
                    onClick={() => selectMockBarcode(code)}
                    type="button"
                    className="flex justify-between items-center p-2 rounded-lg bg-slate-100/50 hover:bg-slate-100 dark:bg-slate-800/30 dark:hover:bg-slate-800/60 text-left text-xs transition-colors"
                  >
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{item.name}</span>
                      <span className="block text-[10px] text-slate-400">{item.category} • {item.storageCondition}</span>
                    </div>
                    <code className="bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded text-[10px] font-mono text-slate-600 dark:text-slate-300">{code}</code>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-2">
            <div id="reader" className="w-full rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700"></div>
            <p className="text-xs text-slate-500 mt-3 text-center">
              Position the barcode inside the camera scanner frame. Ensure adequate lighting.
            </p>
          </div>
        )}
      </GlassCard>
    </div>
  );
};

export default BarcodeScannerModal;
