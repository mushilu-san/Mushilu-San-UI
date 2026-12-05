import { ComponentHarness } from '@angular/cdk/testing';

/** Harness for `<mui-color-picker>`. */
export class MuiColorPickerHarness extends ComponentHarness {
  static hostSelector = 'mui-color-picker';

  private readonly _swatches = this.locatorForAll('[part="swatch"]');
  private readonly _hex = this.locatorFor('[part="hex"]');

  async getValue(): Promise<string> {
    return (await this._hex()).getProperty<string>('value');
  }

  async pickSwatch(color: string): Promise<void> {
    for (const swatch of await this._swatches()) {
      if ((await swatch.getAttribute('aria-label')) === color) return swatch.click();
    }
    throw new Error(`MuiColorPickerHarness: no swatch ${color}`);
  }
}
