import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_ACCEPTED_EXTENSIONS,
  DEFAULT_MAX_FILE_SIZE_BYTES,
  formatFileSize,
  useFileUpload,
  validateSelectedFile,
} from '@/hooks/useFileUpload';

function createMockFile(name: string, sizeBytes: number, type = 'application/pdf'): File {
  const file = new File(['conteudo'], name, { type });
  Object.defineProperty(file, 'size', { value: sizeBytes });
  return file;
}

describe('useFileUpload', () => {
  it('formata tamanhos de arquivo em KB e MB', () => {
    expect(formatFileSize(512)).toBe('0.5 KB');
    expect(formatFileSize(2048)).toBe('2.0 KB');
    expect(formatFileSize(1.5 * 1024 * 1024)).toBe('1.5 MB');
  });

  it('valida tamanho máximo e extensão permitida', () => {
    const valid = createMockFile('relatorio.pdf', 1024);
    const tooLarge = createMockFile('grande.pdf', DEFAULT_MAX_FILE_SIZE_BYTES + 1);
    const invalidExt = createMockFile('script.exe', 1024, 'application/octet-stream');

    expect(
      validateSelectedFile(valid, DEFAULT_MAX_FILE_SIZE_BYTES, DEFAULT_ACCEPTED_EXTENSIONS),
    ).toBeNull();
    expect(
      validateSelectedFile(tooLarge, DEFAULT_MAX_FILE_SIZE_BYTES, DEFAULT_ACCEPTED_EXTENSIONS),
    ).toContain('excede o limite máximo');
    expect(
      validateSelectedFile(invalidExt, DEFAULT_MAX_FILE_SIZE_BYTES, DEFAULT_ACCEPTED_EXTENSIONS),
    ).toContain('Tipo de arquivo não suportado');
  });

  it('seleciona arquivo válido, rejeita inválido e limpa ao remover', () => {
    const onFileSelect = vi.fn();
    const { result } = renderHook(() => useFileUpload({ onFileSelect }));

    const validFile = createMockFile('evidencia.png', 2048, 'image/png');
    act(() => {
      result.current.handleFileChange({
        target: { files: [validFile] },
      } as unknown as React.ChangeEvent<HTMLInputElement>);
    });

    expect(result.current.error).toBeNull();
    expect(onFileSelect).toHaveBeenCalledWith(validFile);

    const invalidFile = createMockFile('malware.sh', 100, 'text/plain');
    act(() => {
      result.current.handleFileChange({
        target: { files: [invalidFile] },
      } as unknown as React.ChangeEvent<HTMLInputElement>);
    });

    expect(result.current.error).toContain('Tipo de arquivo não suportado');
    expect(onFileSelect).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.handleRemove();
    });

    expect(result.current.error).toBeNull();
    expect(onFileSelect).toHaveBeenLastCalledWith(null);
  });
});
