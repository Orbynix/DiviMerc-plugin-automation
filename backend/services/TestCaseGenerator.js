const Anthropic = require('@anthropic-ai/sdk');

class TestCaseGenerator {
  constructor() {
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  async generateFromFeatureDescription(featureDescription, targetModules = []) {
    const moduleContext = targetModules.length > 0
      ? `\nTarget modules: ${targetModules.join(', ')}`
      : '';

    const prompt = `You are an expert Playwright QA engineer. Generate comprehensive test cases from this feature description.

Feature Description:
${featureDescription}${moduleContext}

Generate COMPLETE, RUNNABLE Playwright test cases.

Output ONLY valid JavaScript. No explanations.

Example format:
import { test, expect } from '@playwright/test';
test.describe('Feature', () => {
  test('should work', async ({ page }) => {
    await page.goto('https://add-to-cart.local');
    await expect(page.locator('h1')).toBeVisible();
  });
});`;

    try {
      const message = await this.client.messages.create({
        model: 'claude-opus-4-20250805',
        max_tokens: 8000,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      let testCode = message.content[0].text;

      if (testCode.includes('```')) {
        const match = testCode.match(/```(?:javascript|typescript)?\n([\s\S]*?)\n```/);
        if (match) {
          testCode = match[1];
        }
      }

      return testCode;
    } catch (error) {
      throw new Error(`Test generation failed: ${error.message}`);
    }
  }
}

module.exports = TestCaseGenerator;
