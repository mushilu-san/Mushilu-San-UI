import { ComponentHarness } from '@angular/cdk/testing';

/** Harness for `<mui-tree>`. */
export class MuiTreeHarness extends ComponentHarness {
  static hostSelector = 'mui-tree';

  private readonly _items = this.locatorForAll('[part="item"]');
  private readonly _labels = this.locatorForAll('[part="label"]');

  async getVisibleLabels(): Promise<string[]> {
    return Promise.all((await this._labels()).map((l) => l.text()));
  }

  async selectByLabel(label: string): Promise<void> {
    const index = (await this.getVisibleLabels()).indexOf(label);
    const item = (await this._items())[index];
    if (!item) throw new Error(`MuiTreeHarness: no node "${label}"`);
    await item.click();
  }
}
