import { StorageAdapter, NoteMetadata } from './storage.adapter';
import { HttpStatus } from '../../constants/http-status';
import { logger } from '../../lib/logger';

export class GitHubStorageAdapter implements StorageAdapter {
  private githubToken: string;

  constructor(githubToken: string) {
    this.githubToken = githubToken;
  }
  /**
   * Pushes a Markdown file to a GitHub repository.
   * @param repo The repository in the format "owner/repo".
   * @param filename The desired filename (e.g., "react-hooks-summary.md").
   * @param content The Markdown content to push.
   */
  public async pushToRepository(
    repo: string,
    filename: string,
    content: string
  ): Promise<void> {
    // We store all notes in a specific folder called "Lucy-Notes"
    const path = `${filename}`;

    const url = `https://api.github.com/repos/${repo}/contents/${path}`;

    // Base64 encode the content for the GitHub API
    const base64Content = Buffer.from(content, 'utf-8').toString('base64');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 seconds timeout

    try {
      // First, try to get the file to check if it exists and get its sha
      let sha: string | undefined;
      const getResponse = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.githubToken}`,
          'Accept': 'application/vnd.github.v3+json',
        },
      });

      if (getResponse.ok) {
        const fileData = await getResponse.json();
        sha = fileData.sha;
      }

      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${this.githubToken}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: `Add/Update ${filename} via Lucy Assistant`,
          content: base64Content,
          ...(sha && { sha }), // Include sha if the file exists
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.status === HttpStatus.FORBIDDEN || response.status === HttpStatus.TOO_MANY_REQUESTS) {
        const rateLimitReset = response.headers.get('x-ratelimit-reset');
        if (rateLimitReset) {
          const resetDate = new Date(parseInt(rateLimitReset) * 1000);
          logger.warn({ resetAt: resetDate.toISOString() }, 'GitHub Rate Limit Exceeded');
          throw new Error(`GitHub API rate limit exceeded. Please try again after ${resetDate.toLocaleTimeString()}.`);
        }
        throw new Error('GitHub API rate limit exceeded.');
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        logger.error({ errorData }, 'GitHub API Error');
        if (response.status === HttpStatus.NOT_FOUND) {
          throw new Error(`GitHub repository not found or no access. Please check the repository name in your settings and ensure your token has access.`);
        }
        if (response.status === HttpStatus.UNAUTHORIZED) {
          throw new Error(`GitHub token is invalid or expired. Please check your GitHub token in settings.`);
        }
        throw new Error(`Failed to push to GitHub: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        logger.error('GitHub API Timeout');
        throw new Error('GitHub API request timed out after 15 seconds.');
      }
      throw error; // Re-throw other errors
    }
  }

  public async listNotes(repo: string): Promise<NoteMetadata[]> {
    const url = `https://api.github.com/repos/${repo}/contents/`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.githubToken}`,
          'Accept': 'application/vnd.github.v3+json',
        },
      });

      if (!response.ok) {
        if (response.status === HttpStatus.NOT_FOUND) {
          return []; // Repo or path not found, maybe empty
        }
        throw new Error(`Failed to list GitHub notes: ${response.statusText}`);
      }

      const files = await response.json();
      if (!Array.isArray(files)) {
        return [];
      }

      return files
        .filter((file: any) => file.type === 'file' && file.name.endsWith('.md'))
        .map((file: any) => ({
          filename: file.name,
          source: 'GITHUB',
          url: file.html_url,
        }));
    } catch (error) {
      logger.error({ err: error }, 'Error fetching from GitHub');
      return [];
    }
  }

  public async getNoteContent(repo: string, filename: string): Promise<string> {
    const url = `https://api.github.com/repos/${repo}/contents/${filename}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.githubToken}`,
          'Accept': 'application/vnd.github.v3.raw',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch note content from GitHub: ${response.statusText}`);
      }

      return await response.text();
    } catch (error) {
      logger.error({ err: error }, 'Error fetching note content from GitHub');
      throw error;
    }
  }

  public async deleteNote(repo: string, filename: string): Promise<void> {
    const url = `https://api.github.com/repos/${repo}/contents/${filename}`;
    try {
      // First get the file sha
      const getResponse = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.githubToken}`,
          'Accept': 'application/vnd.github.v3+json',
        },
      });

      if (!getResponse.ok) {
        if (getResponse.status === HttpStatus.NOT_FOUND) return; // Already deleted or doesn't exist
        throw new Error(`Failed to get note sha before deletion: ${getResponse.statusText}`);
      }

      const fileData = await getResponse.json();
      const sha = fileData.sha;

      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.githubToken}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: `Delete ${filename} via Lucy Assistant`,
          sha,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to delete note from GitHub: ${response.statusText}`);
      }
    } catch (error) {
      logger.error({ err: error }, 'Error deleting from GitHub');
      throw error;
    }
  }

  public async renameNote(repo: string, oldFilename: string, newFilename: string): Promise<void> {
    try {
      const content = await this.getNoteContent(repo, oldFilename);
      await this.pushToRepository(repo, newFilename, content);
      await this.deleteNote(repo, oldFilename);
    } catch (error) {
      logger.error({ err: error }, 'Error renaming note in GitHub');
      throw error;
    }
  }
}
