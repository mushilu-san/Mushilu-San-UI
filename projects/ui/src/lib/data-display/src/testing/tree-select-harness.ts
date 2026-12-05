import { ComponentHarness } from '@angular/cdk/testing';

/** Harness for `<mui-tree-select>`. */
export class MuiTreeSelectHarness extends ComponentHarness {
  static hostSelector = 'mui-tree-select';

  private readonly _trigger = this.locatorFor('[part="trigger"]');

  async open(): Promise<void> {
    await (await this._trigger()).click();
  }

  async getText(): Promise<string> {
    return (await (await this._trigger()).text()).replace('▾', '').trim();
  }
}
