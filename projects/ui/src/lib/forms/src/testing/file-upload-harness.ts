import { ComponentHarness } from '@angular/cdk/testing';

/** Harness for `<mui-file-upload>`. */
export class MuiFileUploadHarness extends ComponentHarness {
  static hostSelector = 'mui-file-upload';

  private readonly _names = this.locatorForAll('[part="name"]');
  private readonly _remove = this.locatorForAll('[part="remove"]');

  async getFileNames(): Promise<string[]> {
    return Promise.all((await this._names()).map((n) => n.text()));
  }

  async removeAt(index: number): Promise<void> {
    const button = (await this._remove())[index];
    if (!button) throw new Error(`MuiFileUploadHarness: no file at ${index}`);
    await button.click();
  }
}
