import { BadRequestException } from '@nestjs/common';
import { AdminAiController } from './admin-ai.controller';

describe('AdminAiController', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env['OPENAI_API_KEY'];
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('autocompletes relevant skills excluding existing items', async () => {
    const controller = new AdminAiController();
    const res = await controller.aiAssist({
      action: 'autocomplete_skills',
      categoryLabel: 'AI & Intelligent Interfaces',
      existingSkills: ['LangGraph', 'RAG Pipelines'],
      query: 'web',
    });

    expect(res.action).toBe('autocomplete_skills');
    expect((res as any).suggestions).toContain('WebMCP');
    expect((res as any).suggestions).not.toContain('LangGraph');
  });

  it('polishes executive summary cleanly via deterministic fallback when offline', async () => {
    const controller = new AdminAiController();
    const res = await controller.aiAssist({
      action: 'polish_summary',
      text: 'i am passionate about building fast angular apps with nx monorepos',
    });

    expect(res.action).toBe('polish_summary');
    expect((res as any).polishedText).toBe(
      'Seasoned focused on building fast angular apps with nx monorepos.',
    );
  });

  it('polishes experience highlights with strong action verbs', async () => {
    const controller = new AdminAiController();
    const res = await controller.aiAssist({
      action: 'polish_experience',
      role: 'Senior Frontend Engineer',
      company: 'AVEVA',
      highlights: [
        '- worked on Nx monorepo reducing CI time by 30%',
        'responsible for shared design system libraries',
      ],
    });

    expect(res.action).toBe('polish_experience');
    expect((res as any).polishedHighlights).toEqual([
      'Engineered Nx monorepo reducing CI time by 30%.',
      'Owned shared design system libraries.',
    ]);
  });

  it('rejects missing or invalid payloads', async () => {
    const controller = new AdminAiController();
    await expect(
      controller.aiAssist({ action: 'polish_summary', text: '   ' }),
    ).rejects.toThrow(BadRequestException);
    await expect(
      controller.aiAssist({ action: 'polish_experience', highlights: [] }),
    ).rejects.toThrow(BadRequestException);
  });
});
