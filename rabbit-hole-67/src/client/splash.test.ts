import { describe, expect, it, vi } from 'vitest';

vi.mock('@devvit/web/client', () => ({
  showToast: vi.fn(),
}));

const findButton = (pattern: RegExp) =>
  Array.from(document.querySelectorAll('button')).find((b) =>
    pattern.test(b.textContent ?? '')
  );

describe('Splash', () => {
  it('reveals round 1 and moves on to round 2', async () => {
    document.body.innerHTML = '<div id="app"></div>';

    await import('./splash');

    const tile = findButton(/r\/castiron/);
    expect(tile).toBeTruthy();

    tile!.click();

    expect(document.body.textContent).toContain('1.2M');

    const next = findButton(/go deeper/i);
    expect(next).toBeTruthy();

    next!.click();

    expect(document.body.textContent).toContain(
      'Which post has the most upvotes?'
    );
  });
});
