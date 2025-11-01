"use client";

import { LoginForm } from "@/components/login-form";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface ModalLoginProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ModalLogin({ isOpen, onClose }: ModalLoginProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative w-full max-w-4xl mx-4"
            initial={{ scale: 0.95, opacity: 0, y: -20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: -20 }}
            transition={{ type: "spring", damping: 20, stiffness: 200 }}
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="absolute top-4 right-4 z-10"
            >
              <X className="h-5 w-5" />
            </Button>

            <LoginForm className="bg-slate-200 p-6 rounded-xl shadow-lg border" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
