'use client';

import { File as FileIcon, Upload, X } from 'lucide-react';
import { formatFileSize, useFileUpload } from '@/hooks/useFileUpload';
import { cn } from '@/lib/utils';

export interface FileUploadProps {
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
  maxSizeBytes?: number;
  acceptedExtensions?: readonly string[];
}

export default function FileUpload({
  onFileSelect,
  selectedFile,
  maxSizeBytes,
  acceptedExtensions,
}: FileUploadProps): React.ReactElement {
  const {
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
  } = useFileUpload({ onFileSelect, maxSizeBytes, acceptedExtensions });

  return (
    <div className="w-full">
      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
        Arquivo anexo (opcional)
      </label>

      {selectedFile ? (
        <div className="flex items-center gap-3 rounded-md border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-600 dark:bg-gray-700/50">
          <FileIcon className="h-5 w-5 text-gray-400" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-700 dark:text-gray-200">
              {selectedFile.name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {formatFileSize(selectedFile.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            aria-label="Remover arquivo selecionado"
            className="rounded-md p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-500 dark:hover:bg-gray-600 dark:hover:text-gray-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed px-6 py-8 transition-colors',
            isDragging
              ? 'border-brand-500 bg-brand-50/70 dark:border-brand-400 dark:bg-brand-900/20'
              : 'border-gray-300 hover:border-brand-400 hover:bg-brand-50/50 dark:border-gray-600 dark:hover:border-brand-500 dark:hover:bg-brand-900/10',
          )}
          onClick={openFilePicker}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              openFilePicker();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <Upload className="mb-2 h-8 w-8 text-gray-400" />
          <p className="text-sm text-gray-600 dark:text-gray-300">
            <span className="font-medium text-brand-600 dark:text-brand-400">
              Clique para enviar
            </span>{' '}
            ou arraste um arquivo
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            PDF, PNG, JPG, ZIP até 10MB
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={handleFileChange}
        accept={accept}
      />
    </div>
  );
}
