# Third-party notices

The built-in light/dark theme token values are based on daisyUI 5.7.50 by Pouya Saadeghi.

MIT License

Copyright (c) 2020 Pouya Saadeghi

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Phone numbering data

The phone formatter includes numbering-plan data adapted from [Google libphonenumber's `PhoneNumberMetadata.xml` v9.0.44](https://github.com/google/libphonenumber/blob/v9.0.44/resources/PhoneNumberMetadata.xml).

Copyright (C) 2009 The Libphonenumber Authors. The source credits Shaopeng Jia as its author.

The bundled data retains only the fields used for formatting and calling-code selection. The data is distributed under [Apache License 2.0](LICENSE.phone-numbering-data.txt).

In the source workspace, `python3 scripts/update-phone-numbering-plans.py` regenerates the pinned table. Pass `--release vX.Y.Z` to prepare an update or `--check` to check the generated file.
