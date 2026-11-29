import { expect, test, type Page } from "@playwright/test";

// Runs against tests/fixtures/content: every fixture's correct answer is "Bonne réponse".

async function answerAll(page: Page, correct: number) {
  for (let i = 0; i < 40; i++) {
    const label = i < correct ? "Bonne réponse" : /Mauvaise réponse A/;
    await page.getByRole("radio", { name: label }).check();
    if (i < 39) await page.getByRole("button", { name: "Suivante" }).click();
  }
}

test("every page shows the disclaimer and an h1", async ({ page }) => {
  for (const path of ["/", "/examen/", "/entrainement/", "/questions/", "/livret/", "/livret/chapitre-test/", "/entretien/", "/actualites/", "/a-propos/"]) {
    await page.goto(path);
    await expect(page.getByText("Site non officiel", { exact: false }).first()).toBeVisible();
    await expect(page.locator("h1")).toHaveCount(1);
  }
});

test("exam: 32/40 passes, review shows sources, history is kept", async ({ page }) => {
  await page.goto("/examen/");
  await page.getByRole("button", { name: "Commencer l'examen" }).click();
  await expect(page.getByText("Question 1 sur 40")).toBeVisible();
  await expect(page.getByRole("timer")).toHaveText(/^4[45]:\d\d$/);
  await answerAll(page, 32);
  await page.getByRole("button", { name: "Terminer l'examen" }).click();
  await page.getByRole("button", { name: "Oui, terminer" }).click();
  await expect(page.getByRole("heading", { name: /Résultat : 32 \/ 40/ })).toBeVisible();
  await expect(page.getByText(/^Réussi/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Livret du citoyen 2026, p\. 1/ }).first()).toHaveAttribute("href", /#page=1$/);
  await page.getByRole("button", { name: "Nouvel examen" }).click();
  await expect(page.getByText("32 / 40")).toBeVisible(); // history survives in localStorage
});

test("exam: 31/40 fails", async ({ page }) => {
  await page.goto("/examen/");
  await page.getByRole("button", { name: "Commencer l'examen" }).click();
  await answerAll(page, 31);
  await page.getByRole("button", { name: "Terminer l'examen" }).click();
  await page.getByRole("button", { name: "Oui, terminer" }).click();
  await expect(page.getByText(/^Pas encore/)).toBeVisible();
});

test("exam is keyboard-operable", async ({ page }) => {
  await page.goto("/examen/");
  await page.getByRole("button", { name: "Commencer l'examen" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Question 1 sur 40")).toBeVisible();
  await page.keyboard.press("Tab"); // first choice
  await page.keyboard.press("Space");
  await expect(page.getByRole("radio").first()).toBeChecked();
});

test("practice: wrong answer goes to 'Mes erreurs'", async ({ page }) => {
  await page.goto("/entrainement/");
  await page.getByLabel("Thème").selectOption("histoire-geo-culture"); // no pending fixture question here
  await page.getByLabel("Nombre de questions").selectOption("5");
  await page.getByRole("button", { name: "Commencer" }).click();
  await page.getByRole("radio", { name: /Mauvaise réponse A/ }).check();
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page.getByText("Ce n'est pas la bonne réponse.")).toBeVisible();
  await page.goto("/entrainement/?mode=wrong");
  await expect(page.getByText("1 erreurs à retravailler")).toBeVisible();
  await page.getByRole("button", { name: "Commencer" }).click();
  await expect(page.getByText("Question 1 sur 1")).toBeVisible();
});

test("pending official questions never show an answer", async ({ page }) => {
  await page.goto("/questions/");
  const card = page.getByRole("listitem").filter({ hasText: "Question officielle factice 1 ?" });
  await expect(card.getByText("Réponse en cours de vérification")).toBeVisible();
  await expect(card.getByText("Voir la réponse")).toHaveCount(0);
});

test("livret: search and 'test me on this chapter'", async ({ page }) => {
  await page.goto("/livret/");
  await page.getByLabel("Rechercher dans le Livret").fill("laicite");
  await page.getByRole("link", { name: "Chapitre de test" }).click();
  await expect(page.getByText("Point clé de test")).toBeVisible();
  await page.getByRole("link", { name: "Me tester sur ce chapitre" }).click();
  await page.getByRole("button", { name: "Commencer" }).click();
  await expect(page.getByText("Question 1 sur 2")).toBeVisible();
});

test("about: progress can be erased", async ({ page }) => {
  await page.goto("/a-propos/");
  await page.getByRole("button", { name: "Effacer ma progression" }).click();
  await page.getByRole("button", { name: "Oui" }).click();
  await expect(page.getByText("Votre progression a été effacée.")).toBeVisible();
});

test("marseillaise: steps work and recall scores the refrain", async ({ page }) => {
  await page.goto("/marseillaise/");
  await expect(page.getByRole("heading", { name: "Apprendre La Marseillaise" })).toBeVisible();
  await expect(page.getByText("Allons enfants de la Patrie,")).toBeVisible();
  await page.getByLabel("Partie à apprendre").selectOption({ label: "Refrain" });

  await page.getByRole("tab", { name: /Compléter/ }).click();
  const blanks = page.getByRole("textbox");
  expect(await blanks.count()).toBeGreaterThan(0);
  await blanks.first().fill("zzz");
  await page.getByRole("button", { name: "Vérifier" }).click();
  await expect(page.getByRole("status")).toContainText("mots justes");

  await page.getByRole("tab", { name: /Remettre dans l'ordre/ }).click();
  await page.getByRole("button", { name: "Vérifier" }).click();
  await expect(page.getByRole("status")).toContainText("Pas encore");

  await page.getByRole("tab", { name: /De mémoire/ }).click();
  await page.getByLabel("Votre texte").fill("Aux armes citoyens, formez vos bataillons, marchons marchons, qu'un sang impur abreuve nos sillons");
  await page.getByRole("button", { name: "Vérifier" }).click();
  await expect(page.getByRole("status")).toContainText("par cœur");
  await expect(page.getByRole("tab", { name: /De mémoire/ })).toContainText("✓");
});

test("interview: oral drill shows the model answer and moves on after a self-rating", async ({ page }) => {
  await page.goto("/entretien/");
  await page.getByRole("button", { name: "Commencer" }).click();
  await expect(page.getByText("Question d'entretien factice ?").first()).toBeVisible();
  await page.getByRole("button", { name: "Voir la réponse modèle" }).click();
  await expect(page.getByText("Réponse modèle factice avec [crochets].").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "S'entraîner en QCM sur ce sujet" }).first()).toHaveAttribute("href", "/entrainement/?ids=q-001");
  await page.getByRole("button", { name: "Bien répondu" }).click();
  await expect(page.getByText("Vous avez fait le tour")).toBeVisible();
});
