'use client';

import { useCallback, useRef, useState } from 'react';

export const DEFAULT_MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const DEFAULT_ACCEPTED_EXTENSIONS = [
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.zip',
  '.gz',
  '.tar',
] as const;

/** Formata tamanho em bytes para KB ou MB */
export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}

/** Valida extensão e tamanho máximo do arquivo selecionado */
export function validateSelectedFile(
  file: File,
  maxSizeBytes: number,
  acceptedExtensions: readonly string[],
): string | null {
  if (file.size > maxSizeBytes) {
    const maxMb = Math.round(maxSizeBytes / (1024 * 1024));
    return `O arquivo excede o limite máximo de ${maxMb}MB.`;
  }

  if (acceptedExtensions.length > 0) {
    const lowerName = file.name.toLowerCase();
    const isAllowed = acceptedExtensions.some((ext) => lowerName.endsWith(ext.toLowerCase()));
    if (!isAllowed) {
      return `Tipo de arquivo não suportado. Formatos aceitos: ${acceptedExtensions.join(', ')}.`;
    }
  }

  return null;
}

export interface UseFileUploadOptions {
  onFileSelect: (file: File | null) => void;
  maxSizeBytes?: number;
  acceptedExtensions?: readonly string[];
}

export interface UseFileUploadReturn {
  inputRef: React.RefObject<HTMLInputElement>;
  accept: string;
  isDragging: boolean;
  error: string | null;
  openFilePicker: () => void;
  handleFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleRemove: () => void;
  handleDragOver: (event: React.DragEvent<HTMLDivElement>) => void;
  handleDragLeave: (event: React.DragEvent<HTMLDivElement>) => void;
  handleDrop: (event: React.DragEvent<HTMLDivElement>) => void;
  clearError: () => void;
}

/** Gerencia seleção, drag-and-drop e validação de arquivos para upload */
export function useFileUpload({
  onFileSelect,
  maxSizeBytes = DEFAULT_MAX_FILE_SIZE_BYTES,
  acceptedExtensions = DEFAULT_ACCEPTED_EXTENSIONS,
}: UseFileUploadOptions): UseFileUploadReturn {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accept = acceptedExtensions.join(',');

  const clearInput = useCallback((): void => {
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }, []);

  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  const processFile = useCallback(
    (file: File | null): void => {
      if (!file) {
        setError(null);
        onFileSelect(null);
        return;
      }

      const validationError = validateSelectedFile(file, maxSizeBytes, acceptedExtensions);
      if (validationError) {
        setError(validationError);
        clearInput();
        return;
      }

      setError(null);
      onFileSelect(file);
    },
    [acceptedExtensions, clearInput, maxSizeBytes, onFileSelect],
  );

  const openFilePicker = useCallback((): void => {
    inputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>): void => {
      const file = event.target.files?.[0] ?? null;
      processFile(file);
    },
    [processFile],
  );

  const handleRemove = useCallback((): void => {
    setError(null);
    onFileSelect(null);
    clearInput();
  }, [clearInput, onFileSelect]);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>): void => {
      event.preventDefault();
      setIsDragging(false);
      const file = event.dataTransfer.files?.[0] ?? null;
      processFile(file);
    },
    [processFile],
  );

  return {
    inputRef,
    accept,
    isDragging,
    error,
    openFilePicker,
    handleFileChange,
    handleRemove,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    clearError,
  };
}
