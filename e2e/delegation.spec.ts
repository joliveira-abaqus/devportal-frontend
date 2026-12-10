import { test, expect, type Page } from '@playwright/test';

const TEST_EMAIL = process.env.TEST_USER_EMAIL || 'dev@devportal.local';
const TEST_PASSWORD = process.env.TEST_USER_PASSWORD || 'DevPortal123!';

// Usuários criados pelo prisma/seed.ts do devportal-api
const ASSIGNEE = {
  name: 'Ana Souza',
  email: 'ana.souza@devportal.local',
  password: 'DevPortal123!',
};
const OTHER = { name: 'Carlos Mendes', email: 'carlos.mendes@devportal.local' };

async function login(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Senha').fill(password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

async function createRequest(page: Page, title: string): Promise<void> {
  await page.goto('/requests/new');
  await page.getByLabel('Título').fill(title);
  await page.getByLabel('Descrição').fill('Solicitação criada pelo e2e para validar a delegação');
  await page.getByLabel('Tipo').selectOption('feature');
  await page.getByRole('button', { name: 'Criar Solicitação' }).click();
  await expect(page).toHaveURL(/\/requests\/(?!new)[a-zA-Z0-9-]+/);
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
}

test.describe('Delegação de solicitações', () => {
  test.use({ viewport: { width: 1440, height: 1100 } });

  test('dashboard exibe seções, resumo e solicitações delegadas para mim', async ({ page }) => {
    await login(page, TEST_EMAIL, TEST_PASSWORD);

    await expect(page.getByRole('heading', { name: 'Delegadas para mim' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Minhas Solicitações' })).toBeVisible();
    await expect(page.getByTestId('summary-pending')).toBeVisible();
    await expect(page.getByTestId('summary-in-progress')).toBeVisible();
    await expect(page.getByTestId('summary-done')).toBeVisible();
    await expect(page.getByTestId('summary-delegated-by-me')).toBeVisible();

    // Seed: "Corrigir timeout na exportação de relatórios" foi delegada por Ana Souza para o dev
    const assignedSection = page.getByTestId('section-assigned');
    await expect(assignedSection.getByTestId('request-card').first()).toBeVisible();
    await expect(
      assignedSection.getByText('Corrigir timeout na exportação de relatórios'),
    ).toBeVisible();

    await page.screenshot({ path: 'test-results/dashboard.png', fullPage: true });
  });

  test('delegar solicitação via dropdown e ela aparece para o responsável', async ({ page }) => {
    const title = `Delegação e2e ${Date.now()}`;

    await login(page, TEST_EMAIL, TEST_PASSWORD);
    await createRequest(page, title);

    await expect(page.getByTestId('current-assignee')).toHaveText(/Não delegada/);

    const select = page.getByLabel('Delegar para');
    await expect(select.locator('option', { hasText: ASSIGNEE.name })).toHaveCount(1);
    await select.selectOption({ label: `${ASSIGNEE.name} (${ASSIGNEE.email})` });
    await page.getByRole('button', { name: 'Delegar' }).click();

    await expect(page.getByRole('status')).toHaveText(
      `Solicitação delegada para ${ASSIGNEE.name}.`,
    );
    await expect(page.getByTestId('current-assignee')).toContainText(ASSIGNEE.name);
    await expect(page.locator('[data-event-type="assigned"]').first()).toContainText(
      `delegou para ${ASSIGNEE.name}`,
    );
    await page.screenshot({ path: 'test-results/delegation-detail.png', fullPage: true });

    // Logout e login como o responsável
    await page.getByRole('button', { name: 'Sair' }).click();
    await expect(page).toHaveURL(/\/login/);
    await login(page, ASSIGNEE.email, ASSIGNEE.password);

    const assignedSection = page.getByTestId('section-assigned');
    await expect(assignedSection.getByText(title)).toBeVisible();
    await page.screenshot({ path: 'test-results/assignee-dashboard.png', fullPage: true });

    await page.getByRole('link', { name: 'Delegadas para mim' }).click();
    await expect(page).toHaveURL(/\/dashboard\/assigned/);
    await expect(page.getByRole('link', { name: title })).toBeVisible();
    await page.screenshot({ path: 'test-results/assigned-to-me.png', fullPage: true });
  });

  test('criar solicitação já delegada pelo formulário', async ({ page }) => {
    const title = `Criada delegada e2e ${Date.now()}`;

    await login(page, TEST_EMAIL, TEST_PASSWORD);
    await page.goto('/requests/new');
    await page.getByLabel('Título').fill(title);
    await page.getByLabel('Descrição').fill('Solicitação criada já com responsável definido');
    await page.getByLabel('Tipo').selectOption('bug_fix');
    await page.getByLabel('Delegar para').selectOption({ label: `${OTHER.name} (${OTHER.email})` });
    await page.getByRole('button', { name: 'Criar Solicitação' }).click();

    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await expect(page.getByTestId('current-assignee')).toContainText(OTHER.name);

    await page.goto('/dashboard/mine');
    const row = page.getByRole('row', { name: new RegExp(title) });
    await expect(row).toContainText(OTHER.name);
    await page.screenshot({ path: 'test-results/my-requests.png', fullPage: true });
  });
});
