import React, { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Download, RefreshCw, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui';
import { toast } from 'react-hot-toast';

export const PWAPrompt = () => {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered: ' + r);
    },
    onRegisterError(error) {
      console.error('SW registration error', error);
    },
  });

  const close = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };

  useEffect(() => {
    if (offlineReady) {
      toast.success('App is ready to work offline!', {
        duration: 4000,
        position: 'bottom-right',
      });
    }
  }, [offlineReady]);

  return (
    <AnimatePresence>
      {needRefresh && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-6 right-6 z-[100] max-w-sm w-full bg-white rounded-2xl shadow-2xl border border-slate-100 p-6"
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
              <RefreshCw size={20} className="animate-spin-slow" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-slate-900">Update Available</h3>
              <p className="text-sm text-slate-500 mt-1">
                A new version of Amarach SACCO is available. Refresh to get the latest features.
              </p>
              <div className="flex gap-3 mt-4">
                <Button 
                  onClick={() => updateServiceWorker(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 text-sm font-bold shadow-lg shadow-blue-100"
                >
                  Refresh Now
                </Button>
                <Button 
                  variant="outline"
                  onClick={close}
                  className="rounded-lg px-4 py-2 text-sm font-bold border-slate-200"
                >
                  Later
                </Button>
              </div>
            </div>
            <button onClick={close} className="text-slate-400 hover:text-slate-600 transition-colors">
              <X size={20} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
