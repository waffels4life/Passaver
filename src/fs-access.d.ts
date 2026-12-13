// Minimal typings for the File System Access API parts that lib.dom does not include.
type PassaverPermissionMode = 'read' | 'readwrite';

interface FileSystemHandle {
  queryPermission(descriptor?: { mode?: PassaverPermissionMode }): Promise<PermissionState>;
  requestPermission(descriptor?: { mode?: PassaverPermissionMode }): Promise<PermissionState>;
}

interface Window {
  showDirectoryPicker(options?: {
    id?: string;
    mode?: PassaverPermissionMode;
  }): Promise<FileSystemDirectoryHandle>;
}
