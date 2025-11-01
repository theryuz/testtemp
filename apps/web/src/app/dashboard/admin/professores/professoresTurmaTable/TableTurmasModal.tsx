"use client";

import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight } from "lucide-react";

interface TableTurmasModalProps {
  isOpen: boolean;
  onClose: () => void;
  professorId: string;
  instituicaoId: string;
}

export function TableTurmasModal({
  isOpen,
  onClose,
  professorId,
  instituicaoId,
}: TableTurmasModalProps) {
  const handleRedirect = () => {
    window.location.href = '/dashboard/martial-arts/instructors';
  };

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
            className="relative w-full max-w-md mx-4"
            initial={{ scale: 0.95, opacity: 0, y: -20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: -20 }}
            transition={{ type: "spring", damping: 20, stiffness: 200 }}
          >
            <div className="bg-background rounded-lg p-6">
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="absolute top-4 right-4 z-10"
              >
                <X className="h-5 w-5" />
              </Button>

              <div className="text-center space-y-4">
                <h3 className="text-lg font-semibold">Sistema Migrado</h3>
                <p className="text-muted-foreground">
                  Esta funcionalidade foi migrada para o novo sistema de artes marciais.
                </p>
                <Button onClick={handleRedirect} className="w-full">
                  Ir para Instrutores
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
