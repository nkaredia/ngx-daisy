# Third-party notices

The phone formatter includes numbering-plan data adapted from [Google libphonenumber's `PhoneNumberMetadata.xml` v9.0.44](https://github.com/google/libphonenumber/blob/v9.0.44/resources/PhoneNumberMetadata.xml).

Copyright (C) 2009 The Libphonenumber Authors. The source credits Shaopeng Jia as its author.

The bundled data retains only the fields used for formatting and calling-code selection. The data is distributed under [Apache License 2.0](LICENSE.phone-numbering-data.txt).

In the source workspace, `python3 scripts/update-phone-numbering-plans.py` regenerates the pinned table. Pass `--release vX.Y.Z` to prepare an update or `--check` to check the generated file.
