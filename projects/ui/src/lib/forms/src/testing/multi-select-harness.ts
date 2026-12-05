import { ComponentHarness } from '@angular/cdk/testing';

/** Harness for `<mui-multi-select>`. */
export class MuiMultiSelectHarness extends ComponentHarness {
  static hostSelector = 'mui-multi-select';

  private readonly _input = this.locatorFor('[part="input"]');
  private readonly _options = this.locatorForAll('[part="option"]');
  private readonly _chips = this.locatorForAll('[part="chip"] > span:first-child');

  async open(): Promise<void> {
    await (await this._input()).click();
  }

  async getSelectedLabels(): Promise<string[]> {
    return Promise.all((await this._chips()).map((c) => c.text()));
  }

  async toggleOption(label: string): Promise<void> {
    await this.open();
    for (const option of await this._options()) {
      if ((await option.text()).includes(label)) return option.click();
    }
    throw new Error(`MuiMultiSelectHarness: no option "${label}"`);
  }
}
