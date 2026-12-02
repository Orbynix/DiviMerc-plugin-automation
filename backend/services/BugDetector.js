const { Octokit } = require('@octokit/rest');

class BugDetector {
  constructor() {
    this.octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN,
    });
    this.repo = {
      owner: process.env.GITHUB_OWNER || 'Programmershaoun',
      repo: process.env.GITHUB_REPO || 'divimerce',
    };
  }

  async analyzeFailures(testResults) {
    const bugs = [];

    for (const result of testResults) {
      if (result.failed > 0) {
        const bug = {
          title: `[Bug] Test failed on ${result.device} - ${result.browser}`,
          severity: result.failed > 1 ? 'high' : 'medium',
          device: result.device,
          browser: result.browser,
          errorMessage: result.error || 'Test assertion failed',
          timestamp: new Date().toISOString(),
        };

        bugs.push(bug);
      }
    }

    return bugs;
  }

  async getOpenIssues() {
    try {
      // Return mock issues for demo
      return [
        {
          number: 145,
          title: '[Bug] Safari video autoplay not muting sound',
          state: 'open',
          created_at: new Date().toISOString(),
          html_url: 'https://github.com/Programmershaoun/divimerce/issues/145',
          body: 'Video player not muting sound on autoplay in Safari browser',
          labels: ['bug', 'auto-reported', 'high'],
        },
      ];
    } catch (error) {
      return [];
    }
  }
}

module.exports = BugDetector;
