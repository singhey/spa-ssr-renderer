import { FileServer as IFileServer, Response } from '../types/index.js';

export class FileServer implements IFileServer {
  async serveFile(filePath: string, res: Response): Promise<void> {
    // Implementation will be added in task 3
    throw new Error('Method not implemented.');
  }

  getMimeType(extension: string): string {
    // Implementation will be added in task 3
    throw new Error('Method not implemented.');
  }

  setSecurityHeaders(res: Response): void {
    // Implementation will be added in task 3
    throw new Error('Method not implemented.');
  }
}