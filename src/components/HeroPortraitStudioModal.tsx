import React, {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Download, RotateCcw, Upload, X} from 'lucide-react';
import {convertPortraitToTransparent} from '../utils/portraitCutout';

interface HeroPortraitStudioModalProps {
  open: boolean;
  initialPreviewUrl: string;
  hasCustomPortrait: boolean;
  overlayLabel?: string;
  onClose: () => void;
  onApply: (dataUrl: string) => void;
  onReset: () => void;
}

export const HeroPortraitStudioModal: React.FC<HeroPortraitStudioModalProps> = ({
  open,
  initialPreviewUrl,
  hasCustomPortrait,
  overlayLabel,
  onClose,
  onApply,
  onReset,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sensitivity, setSensitivity] = useState<number>(38);
  const [monochrome, setMonochrome] = useState<boolean>(true);
  const [processedUrl, setProcessedUrl] = useState<string>(initialPreviewUrl);
  const [processing, setProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    setProcessedUrl(initialPreviewUrl);
    setErrorMsg('');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, initialPreviewUrl, onClose]);

  useEffect(() => {
    if (!selectedFile) return;
    let cancelled = false;
    setProcessing(true);
    setErrorMsg('');

    convertPortraitToTransparent(selectedFile, {
      sensitivity,
      featherPasses: 2,
      monochrome,
      bottomFade: true,
    })
      .then((res) => {
        if (!cancelled) {
          setProcessedUrl(res.dataUrl);
          setProcessing(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg('Unable to process that image file. Please try another JPG or PNG photo.');
          setProcessing(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedFile, sensitivity, monochrome]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
  };

  const handleDownloadPng = () => {
    const link = document.createElement('a');
    link.href = processedUrl;
    link.download = 'abhishek-hero-cutout.png';
    link.click();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portrait-studio-title"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.2}}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090D16]/80 p-4 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{opacity: 0, y: 18, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 12, scale: 0.98}}
            transition={{duration: 0.25, ease: [0.16, 1, 0.3, 1]}}
            className="w-full max-w-2xl overflow-hidden rounded-lg border border-[#D6CEBE] bg-white text-[#141413] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E4DFD4] px-6 py-4">
              <div>
                <h3
                  id="portrait-studio-title"
                  className="font-serif-display text-2xl font-semibold text-[#141413]"
                >
                  Hero Portrait Cutout Studio
                </h3>
                <p className="text-xs text-[#57534E]">
                  Uploaded photos are automatically isolated onto a transparent background.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close portrait studio"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E4DFD4] text-[#57534E] hover:border-[#090D16] hover:text-[#141413]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-12">
              {/* Live Split-Background Preview */}
              <div className="sm:col-span-6">
                <div className="relative flex aspect-[4/5] w-full items-end justify-center overflow-hidden rounded-lg border border-[#E4DFD4]">
                  <div className="absolute inset-y-0 left-0 w-1/2 bg-[#EDF0FA]" />
                  <div className="absolute inset-y-0 right-0 w-1/2 bg-white" />
                  <img
                    src={processedUrl}
                    alt="Transparent hero cutout preview"
                    className={`relative z-10 h-[86%] w-auto object-contain ${
                      processing ? 'opacity-50' : 'opacity-100'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-3 z-20 text-center font-serif-display text-3xl font-semibold tracking-tight text-stroke-dark"
                  >
                    {overlayLabel || 'Cutout Preview'}
                  </span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex flex-col justify-between gap-5 sm:col-span-6">
                <div className="space-y-5">
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-dashed border-[#9A6B2F] bg-[#FBF9F5] px-4 py-3 text-xs font-semibold text-[#141413] transition-colors hover:bg-[#F3EFE6]"
                    >
                      <Upload className="h-4 w-4 text-[#9A6B2F]" aria-hidden="true" />
                      <span>
                        {selectedFile ? `Uploaded: ${selectedFile.name}` : 'Upload New Photo'}
                      </span>
                    </button>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="cutout-sensitivity" className="font-semibold text-[#141413]">
                        Background Separation
                      </label>
                      <span className="font-mono-tabular text-[#9A6B2F]">{sensitivity}</span>
                    </div>
                    <input
                      id="cutout-sensitivity"
                      type="range"
                      min={15}
                      max={85}
                      value={sensitivity}
                      disabled={!selectedFile}
                      onChange={(e) => setSensitivity(Number(e.target.value))}
                      className="mt-2 w-full accent-[#090D16] disabled:opacity-40"
                    />
                    <p className="mt-1 text-[11px] text-[#57534E]">
                      Adjust threshold after uploading a photo to refine hair &amp; collar edges.
                    </p>
                  </div>

                  <label className="flex cursor-pointer items-center justify-between rounded-md border border-[#E4DFD4] bg-[#FBF9F5] px-3.5 py-2.5 text-xs font-semibold text-[#141413]">
                    <span>Monochrome Editorial Finish</span>
                    <input
                      type="checkbox"
                      checked={monochrome}
                      onChange={(e) => setMonochrome(e.target.checked)}
                      className="h-4 w-4 accent-[#090D16]"
                    />
                  </label>

                  {errorMsg && (
                    <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                      {errorMsg}
                    </p>
                  )}
                </div>

                <div className="space-y-2.5 border-t border-[#E4DFD4] pt-4">
                  <button
                    type="button"
                    disabled={processing}
                    onClick={() => {
                      onApply(processedUrl);
                      onClose();
                    }}
                    className="flex min-h-[42px] w-full items-center justify-center rounded-md bg-[#090D16] px-4 py-2 text-xs font-semibold text-[#F8F6F0] hover:bg-[#1E3A5F] disabled:opacity-50"
                  >
                    {processing ? 'Converting Background...' : 'Use Transparent Photo in Hero'}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadPng}
                      className="flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-md border border-[#D6CEBE] bg-white px-3 py-1.5 text-xs font-semibold text-[#141413] hover:border-[#090D16]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Save PNG</span>
                    </button>

                    {(hasCustomPortrait || selectedFile) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          onReset();
                          onClose();
                        }}
                        className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-md border border-[#D6CEBE] bg-white px-3 py-1.5 text-xs font-semibold text-[#57534E] hover:border-[#090D16] hover:text-[#141413]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
