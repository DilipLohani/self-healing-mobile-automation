import { el } from '../wdio/element.js';
import { mergeRows, toRows, type CartRow } from './cart-rows.js';
import { APP_ID, parseAmount } from './ids.js';
import type { Product } from './products.page.js';

const title = el('cart.title', [{ using: 'id', value: APP_ID('toolbar_title') }]);
const terms = el('cart.terms', [{ using: 'id', value: APP_ID('termsButton') }]);
const termsClose = el('cart.termsClose', [{ using: 'id', value: 'android:id/button1' }]);
const consent = el('cart.consentCheckbox', [{ using: '-android uiautomator', value: 'new UiSelector().className("android.widget.CheckBox")' }]);
const proceed = el('cart.proceedButton', [{ using: 'id', value: APP_ID('btnProceed') }]);

const byId = (id: string) => `android=new UiSelector().resourceId("${APP_ID(id)}")`;
const dialogTitle = byId('alertTitle');
const cartRowTexts = `android=new UiSelector().resourceIdMatches(".*:id/product(Name|Price)")`;

const visibleRows = async (): Promise<CartRow[]> =>
  toRows(await $$(cartRowTexts).map(async (e) => ({ id: (await e.getAttribute('resource-id')) ?? '', text: await e.getText() })));

export const cartPage = {
  async waitUntilOpen() {
    const t = await title.get({ requireUsable: false });
    await t.waitUntil(async () => (await t.getText()) === 'Cart', { timeout: 10_000, timeoutMsg: 'Cart screen did not open' });
  },
  /**
   * All cart rows (name + price), scrolling to the end: how many fit on screen depends on the device.
   * Assertion values: read directly, never healed.
   */
  async items(): Promise<Product[]> {
    const list = await $(byId('rvCartProductList'));
    let screen = await visibleRows();
    let rows = screen;
    for (let i = 0; i < 15; i++) {
      await driver.execute('mobile: scrollGesture', { elementId: list.elementId, direction: 'down', percent: 0.4, speed: 1500 });
      const next = await visibleRows();
      if (JSON.stringify(next) === JSON.stringify(screen)) break;
      rows = mergeRows(rows, next);
      screen = next;
    }
    return rows.map((r) => ({ name: r.name, price: parseAmount(r.price ?? '') }));
  },
  /** Assertion value: read directly. */
  async displayedTotal(): Promise<number> {
    return parseAmount(await $(byId('totalAmountLbl')).getText());
  },
  /** Long-press the terms link; returns the dialog title. */
  async openTerms(): Promise<string> {
    const t = await terms.get();
    await browser.execute('mobile: longClickGesture', { elementId: t.elementId, duration: 2000 });
    await $(dialogTitle).waitForExist({ timeout: 10_000 });
    return $(dialogTitle).getText();
  },
  async closeTerms() {
    await (await termsClose.get()).click();
  },
  async isTermsOpen(): Promise<boolean> {
    return $(dialogTitle).waitForExist({ timeout: 3_000, reverse: true }).then(
      () => false,
      () => true,
    );
  },
  async tickConsent() {
    await (await consent.get()).click();
  },
  async proceed() {
    await (await proceed.get()).click();
  },
  async checkoutCompleted(): Promise<boolean> {
    return browser
      .waitUntil(async () => (await driver.getCurrentActivity()).endsWith('WebViewActivity'), { timeout: 15_000 })
      .then(
        () => true,
        () => false,
      );
  },
};
