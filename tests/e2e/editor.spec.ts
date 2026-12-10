import type { Page } from "@playwright/test";
import en from "../../messages/en.json";
import { expect, registerAndVerify, test, uniqueEmail } from "./helpers";

type Snapshot = { pages: { id: string; name: string; elements: { type: string; x: number; y: number; [k: string]: unknown }[] }[] };

const snapshot = (page: Page) =>
  page.evaluate(() => (window as unknown as { __whiteboard: { board: { toSnapshot(): unknown } } }).__whiteboard.board.toSnapshot()) as Promise<Snapshot>;
const currentPageId = (page: Page) =>
  page.evaluate(() => (window as unknown as { __whiteboard: { ui: { get(): { pageId: string } } } }).__whiteboard.ui.get().pageId);
const elementsOnCurrentPage = async (page: Page) => {
  const [snap, id] = await Promise.all([snapshot(page), currentPageId(page)]);
  return snap.pages.find((p) => p.id === id)!.elements;
};

async function drag(page: Page, from: [number, number], to: [number, number], steps = 12) {
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move(...to, { steps });
  await page.mouse.up();
}

const tool = (page: Page, name: keyof typeof en.Editor.tools) => page.getByRole("button", { name: en.Editor.tools[name], exact: true });

test.beforeEach(async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await registerAndVerify(page, uniqueEmail("editor"));
  await page.getByRole("link", { name: en.Dashboard.openScratchpad }).click();
  await expect(page.getByTestId("board-canvas")).toBeVisible();
  await expect(page.locator("canvas").first()).toBeVisible();
});

test("draw with the pen, then undo and redo", async ({ page }) => {
  await tool(page, "pen").click();
  await drag(page, [300, 300], [500, 380]);
  await expect.poll(async () => (await elementsOnCurrentPage(page)).map((e) => e.type)).toEqual(["stroke"]);

  await page.keyboard.press("ControlOrMeta+z");
  await expect.poll(async () => (await elementsOnCurrentPage(page)).length).toBe(0);
  await page.getByRole("button", { name: en.Editor.redo }).click();
  await expect.poll(async () => (await elementsOnCurrentPage(page)).length).toBe(1);
});

test("draw a rectangle, move it, resize nothing else, and delete it", async ({ page }) => {
  await page.keyboard.press("r");
  await drag(page, [300, 250], [450, 350]);
  const [rect] = await elementsOnCurrentPage(page);
  expect(rect).toMatchObject({ type: "shape", shape: "rect", x: 300, y: 250, width: 150, height: 100 });
  await expect(tool(page, "select")).toHaveAttribute("aria-pressed", "true"); // switches to select after drawing

  // Drag it by its top edge, away from the resize handles (unfilled shapes are hit on the outline).
  await drag(page, [340, 250], [440, 310]);
  await expect.poll(async () => (await elementsOnCurrentPage(page))[0]).toMatchObject({ x: 400, y: 310 });

  await page.keyboard.press("Delete");
  await expect.poll(async () => (await elementsOnCurrentPage(page)).length).toBe(0);
});

test("marquee-select, duplicate, copy and paste", async ({ page }) => {
  await page.keyboard.press("p");
  await drag(page, [300, 300], [360, 340]);
  await drag(page, [400, 300], [460, 340]);
  await page.keyboard.press("v");
  await drag(page, [250, 250], [520, 420]); // marquee around both
  await page.keyboard.press("ControlOrMeta+d");
  await expect.poll(async () => (await elementsOnCurrentPage(page)).length).toBe(4);

  await page.keyboard.press("ControlOrMeta+c");
  await page.keyboard.press("ControlOrMeta+v");
  await expect.poll(async () => (await elementsOnCurrentPage(page)).length).toBe(6);
});

test("add text and a sticky note, then edit the text", async ({ page }) => {
  await tool(page, "text").click();
  await page.mouse.click(300, 300);
  await page.keyboard.type("Pythagoras: a² + b² = c²");
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await elementsOnCurrentPage(page)).map((e) => e.text)).toEqual(["Pythagoras: a² + b² = c²"]);

  await tool(page, "sticky").click();
  await page.mouse.click(700, 400);
  await page.keyboard.type("Homework: p. 42");
  await page.mouse.click(1000, 150); // click away commits
  await expect.poll(async () => (await elementsOnCurrentPage(page)).find((e) => e.type === "sticky")?.text).toBe("Homework: p. 42");

  // Double-click the text to edit it again.
  await page.mouse.dblclick(320, 300);
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("Edited");
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await elementsOnCurrentPage(page)).find((e) => e.type === "text")?.text).toBe("Edited");
});

test("empty text boxes are discarded", async ({ page }) => {
  await page.keyboard.press("t");
  await page.mouse.click(300, 300);
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await elementsOnCurrentPage(page)).length).toBe(0);
});

test("object eraser removes what it touches as one undo step", async ({ page }) => {
  await page.keyboard.press("p");
  await drag(page, [300, 300], [500, 300]);
  await drag(page, [300, 400], [500, 400]);
  await page.keyboard.press("e");
  await drag(page, [400, 250], [400, 450]);
  await expect.poll(async () => (await elementsOnCurrentPage(page)).length).toBe(0);
  await page.keyboard.press("ControlOrMeta+z");
  await expect.poll(async () => (await elementsOnCurrentPage(page)).length).toBe(2);
});

test("stroke eraser cuts a stroke in two", async ({ page }) => {
  await page.keyboard.press("p");
  await drag(page, [300, 300], [600, 300], 30);
  await page.keyboard.press("e");
  await page.getByRole("combobox", { name: en.Editor.props.eraserMode }).selectOption("stroke");
  await drag(page, [450, 250], [450, 350]);
  await expect.poll(async () => (await elementsOnCurrentPage(page)).map((e) => e.type)).toEqual(["stroke", "stroke"]);
});

test("pen colour from the properties panel is used for new strokes", async ({ page }) => {
  await page.keyboard.press("p");
  await page.getByRole("button", { name: `${en.Editor.props.color} #dc2626` }).click();
  await drag(page, [300, 300], [400, 350]);
  await expect.poll(async () => (await elementsOnCurrentPage(page))[0]?.color).toBe("#dc2626");
});

test("changing the style of a selected shape", async ({ page }) => {
  await page.keyboard.press("r");
  await drag(page, [300, 250], [450, 350]);
  await page.getByRole("button", { name: `${en.Editor.props.fill} #059669` }).click();
  await expect.poll(async () => (await elementsOnCurrentPage(page))[0]?.fill).toBe("#059669");
  await page.getByRole("combobox", { name: en.Editor.props.shape }).selectOption("ellipse");
  await expect.poll(async () => (await elementsOnCurrentPage(page))[0]?.shape).toBe("ellipse");
});

test("pages: add, draw on each, switch, delete", async ({ page }) => {
  await page.keyboard.press("p");
  await drag(page, [300, 300], [400, 350]);

  await page.getByRole("button", { name: en.Editor.pages.label, exact: true }).click();
  await page.getByRole("button", { name: en.Editor.pages.add }).click();
  await expect(page.getByText("Page 2 of 2")).toBeVisible();
  expect(await elementsOnCurrentPage(page)).toHaveLength(0);
  await drag(page, [300, 300], [400, 350]);
  await drag(page, [300, 400], [400, 450]);

  await page.getByRole("button", { name: en.Editor.pages.previous }).click();
  await expect(page.getByText("Page 1 of 2")).toBeVisible();
  expect(await elementsOnCurrentPage(page)).toHaveLength(1);

  const snap = await snapshot(page);
  expect(snap.pages.map((p) => p.elements.length)).toEqual([1, 2]);

  await page.getByRole("button", { name: en.Editor.pages.delete }).first().click({ force: true });
  await expect(page.getByText("Page 1 of 1")).toBeVisible();
  expect(await elementsOnCurrentPage(page)).toHaveLength(2);
});

test("zoom controls and wheel zoom", async ({ page }) => {
  await page.getByRole("button", { name: en.Editor.view.zoomIn }).click();
  await expect(page.getByRole("button", { name: en.Editor.view.resetZoom })).toHaveText("120%");
  await page.getByRole("button", { name: en.Editor.view.resetZoom }).click();
  await expect(page.getByRole("button", { name: en.Editor.view.resetZoom })).toHaveText("100%");
  await page.mouse.move(600, 400);
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, -200);
  await page.keyboard.up("Control");
  await expect(page.getByRole("button", { name: en.Editor.view.resetZoom })).not.toHaveText("100%");
});

test("the editor UI is translated", async ({ page }) => {
  await page.goto("/dashboard/settings");
  await page.getByLabel(en.LocaleSwitcher.label).selectOption("de");
  await page.goto("/scratchpad");
  await expect(page.getByRole("button", { name: "Stift", exact: true })).toBeVisible();
});
