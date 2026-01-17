import { RequestRouter as IRequestRouter, Request, Response } from '../types/index.js';

export class RequestRouter implements IRequestRouter {
  async handleRequest(req: Request, res: Response): Promise<void> {
    // Implementation will be added in task 4
    throw new Error('Method not implemented.');
  }

  isFileRequest(path: string): boolean {
    // Implementation will be added in task 4
    throw new Error('Method not implemented.');
  }

  fileExists(path: string): boolean {
    // Implementation will be added in task 4
    throw new Error('Method not implemented.');
  }
}